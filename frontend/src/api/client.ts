import type {
  AdminProductRequest,
  AdminProductResponse,
  ImageUploadResponse,
  LoginResponse,
  ProductResponse,
  RefreshTokenResponse,
} from './types';
import {
  clearSession,
  decodeJwtPayload,
  readSession,
  writeSession,
} from '../auth/session';

const DEFAULT_BASE_URL = 'http://localhost:8080';

export const API_BASE_URL = (
  import.meta.env.VITE_API_URL || DEFAULT_BASE_URL
).replace(/\/+$/, '');

/** Refresh this long before the access token actually expires. */
const REFRESH_SKEW_MS = 60_000;

export class ApiError extends Error {
  readonly status: number;
  readonly errors: string[];

  constructor(status: number, message: string, errors: string[] = []) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

interface RequestOptions {
  method?: string;
  body?: unknown;
  formData?: FormData;
  /** Sends the stored bearer token and refreshes it when needed. */
  auth?: boolean;
  signal?: AbortSignal;
}

/**
 * The stored session was replaced or cleared while a refresh was in flight, so
 * the response belongs to a session that no longer exists. It must neither be
 * written (that would resurrect a logged-out session or overwrite a new login)
 * nor clear the current one.
 */
class SessionChangedError extends ApiError {
  constructor() {
    super(401, 'La sesión cambió mientras se renovaba el token.');
    this.name = 'SessionChangedError';
  }
}

async function send<T>(
  path: string,
  options: RequestOptions,
  token?: string | null,
): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  let body: BodyInit | undefined;
  if (options.formData) {
    body = options.formData;
  } else if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(options.body);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: options.method ?? 'GET',
    headers,
    body,
    signal: options.signal,
  });

  const hasJsonBody =
    response.headers.get('content-type')?.includes('application/json') ?? false;
  const parsed = hasJsonBody
    ? ((await response.json().catch(() => null)) as unknown)
    : null;

  if (!response.ok) {
    const errorBody = parsed as {
      message?: string;
      errors?: string[];
    } | null;
    throw new ApiError(
      response.status,
      errorBody?.message ?? `Request failed with status ${response.status}`,
      Array.isArray(errorBody?.errors) ? errorBody.errors : [],
    );
  }

  return (parsed ?? undefined) as T;
}

function isAccessTokenExpiringSoon(token: string): boolean {
  const exp = decodeJwtPayload(token)?.exp;
  // An opaque or undecodable token gives no deadline: fall back to the 401 path.
  if (typeof exp !== 'number') return false;
  return exp * 1000 - Date.now() <= REFRESH_SKEW_MS;
}

let refreshInFlight: Promise<string> | null = null;

/**
 * Exchanges the stored refresh token for a new access token and persists the
 * rotated pair. Concurrent callers share one request. Any failure clears the
 * session: without a usable refresh token the admin surface cannot continue.
 */
async function refreshAccessToken(): Promise<string> {
  const current = readSession();
  if (!current?.refreshToken) {
    throw new ApiError(401, 'La sesión no tiene refresh token.');
  }

  const sentRefreshToken = current.refreshToken;

  refreshInFlight ??= (async () => {
    const response = await send<RefreshTokenResponse>('/api/auth/refreshToken', {
      method: 'POST',
      body: { refreshToken: sentRefreshToken },
    });

    const latest = readSession();
    if (!latest || latest.refreshToken !== sentRefreshToken) {
      throw new SessionChangedError();
    }

    if (typeof response?.token !== 'string' || response.token.length === 0) {
      throw new ApiError(401, 'El servidor no devolvió un access token.');
    }

    writeSession({
      username: response.username ?? current.username,
      email: response.email ?? current.email,
      token: response.token,
      refreshToken: response.refreshToken ?? sentRefreshToken,
    });

    return response.token;
  })();

  try {
    return await refreshInFlight;
  } catch (cause) {
    // The server answered: the refresh token is dead, so is the session.
    // A transport failure proves nothing about the token — keep the session and
    // let the page offer Retry instead of signing the admin out.
    if (cause instanceof ApiError && !(cause instanceof SessionChangedError)) {
      clearSession();
    }
    throw cause;
  } finally {
    refreshInFlight = null;
  }
}

async function request<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  if (!options.auth) return send<T>(path, options);

  const session = readSession();
  const canRefresh = Boolean(session?.refreshToken);
  let token = session?.token ?? null;

  if (token && canRefresh && isAccessTokenExpiringSoon(token)) {
    token = await refreshAccessToken();
  }

  try {
    return await send<T>(path, options, token);
  } catch (cause) {
    if (!canRefresh || !(cause instanceof ApiError) || cause.status !== 401) {
      throw cause;
    }
    return send<T>(path, options, await refreshAccessToken());
  }
}

export const productsApi = {
  list: (name?: string, signal?: AbortSignal) =>
    request<ProductResponse[]>(
      `/api/user/products${
        name ? `?name=${encodeURIComponent(name)}` : ''
      }`,
      { signal },
    ),
  get: (id: number, signal?: AbortSignal) =>
    request<ProductResponse>(`/api/user/products/${id}`, { signal }),
};

export const authApi = {
  login: (username: string, password: string) =>
    request<LoginResponse>('/api/auth/login', {
      method: 'POST',
      body: { username, password },
    }),
};

export const adminProductsApi = {
  list: (name?: string, signal?: AbortSignal) =>
    request<AdminProductResponse[]>(
      `/api/admin/products${name ? `?name=${encodeURIComponent(name)}` : ''}`,
      { auth: true, signal },
    ),
  create: (payload: AdminProductRequest) =>
    request<AdminProductResponse>('/api/admin/products', {
      method: 'POST',
      auth: true,
      body: payload,
    }),
  update: (id: number, payload: AdminProductRequest) =>
    request<AdminProductResponse>(`/api/admin/products/${id}`, {
      method: 'PUT',
      auth: true,
      body: payload,
    }),
  remove: (id: number) =>
    request<void>(`/api/admin/products/${id}`, {
      method: 'DELETE',
      auth: true,
    }),
  uploadImage: (file: File) => {
    const form = new FormData();
    form.append('file', file);
    return request<ImageUploadResponse>('/api/admin/image', {
      method: 'POST',
      auth: true,
      formData: form,
    });
  },
};
