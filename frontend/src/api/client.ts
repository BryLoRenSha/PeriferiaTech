import type {
  AdminProductRequest,
  AdminProductResponse,
  ImageUploadResponse,
  LoginResponse,
  ProductResponse,
} from './types';

const DEFAULT_BASE_URL = 'http://localhost:8080';

export const API_BASE_URL = (
  import.meta.env.VITE_API_URL || DEFAULT_BASE_URL
).replace(/\/+$/, '');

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
  token?: string | null;
  signal?: AbortSignal;
}

async function request<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (options.token) headers.Authorization = `Bearer ${options.token}`;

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
  list: (token: string, name?: string, signal?: AbortSignal) =>
    request<AdminProductResponse[]>(
      `/api/admin/products${name ? `?name=${encodeURIComponent(name)}` : ''}`,
      { token, signal },
    ),
  create: (token: string, payload: AdminProductRequest) =>
    request<AdminProductResponse>('/api/admin/products', {
      method: 'POST',
      token,
      body: payload,
    }),
  update: (token: string, id: number, payload: AdminProductRequest) =>
    request<AdminProductResponse>(`/api/admin/products/${id}`, {
      method: 'PUT',
      token,
      body: payload,
    }),
  remove: (token: string, id: number) =>
    request<void>(`/api/admin/products/${id}`, {
      method: 'DELETE',
      token,
    }),
  uploadImage: (token: string, file: File) => {
    const form = new FormData();
    form.append('file', file);
    return request<ImageUploadResponse>('/api/admin/image', {
      method: 'POST',
      token,
      formData: form,
    });
  },
};
