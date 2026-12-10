import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError, adminProductsApi, authApi, productsApi } from './client';
import type { AdminProductRequest, ProductResponse } from './types';
import { clearSession, readSession, writeSession } from '../auth/session';
import { ADMIN_TOKEN, makeToken } from '../test/token';

const product: ProductResponse = {
  id: 7,
  name: 'Mouse VXE Dragonfly R1',
  description: 'Sensor PAW3395 ultraligero de 49g',
  category: 'RATONES',
  price: 45.9,
  quantity: 12,
  images: ['https://res.cloudinary.com/demo/mouse.webp'],
};

const payload: AdminProductRequest = {
  name: 'Mouse VXE Dragonfly R1',
  description: 'Sensor PAW3395 ultraligero de 49g',
  category: 'RATONES',
  price: 45.9,
  quantity: 12,
  active: true,
  images: [
    { url: 'https://img/1.jpg', publicId: 'products/1' },
    { url: 'https://img/2.jpg', publicId: 'products/2' },
    { url: 'https://img/3.jpg', publicId: 'products/3' },
    { url: 'https://img/4.jpg', publicId: 'products/4' },
  ],
};

function jsonResponse(body: unknown, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: new Headers({ 'content-type': 'application/json' }),
    json: async () => body,
  } as Response;
}

function emptyResponse(status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: new Headers(),
    json: async () => {
      throw new SyntaxError('Unexpected end of JSON input');
    },
  } as unknown as Response;
}

const storedSession = {
  username: 'admin',
  email: 'admin@periferiatech.com',
  token: ADMIN_TOKEN,
  refreshToken: 'rt-1',
};

const nowSeconds = () => Math.floor(Date.now() / 1000);

function tokenExpiringIn(seconds: number) {
  return makeToken({
    sub: 'admin',
    role: 'ROLE_ADMIN',
    exp: nowSeconds() + seconds,
  });
}

function bearer(init?: RequestInit) {
  return new Headers(init?.headers).get('Authorization');
}

function refreshResponse(token: string, refreshToken: string) {
  return {
    username: null,
    email: null,
    token,
    refreshToken,
  };
}

beforeEach(() => {
  localStorage.clear();
  writeSession(storedSession);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('productsApi', () => {
  it('requests the public catalog endpoint', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse([product]));
    vi.stubGlobal('fetch', fetchMock);

    await expect(productsApi.list()).resolves.toEqual([product]);
    expect(fetchMock.mock.calls[0][0]).toBe(
      'http://localhost:8080/api/user/products',
    );
  });

  it('encodes the optional name filter', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse([]));
    vi.stubGlobal('fetch', fetchMock);

    await productsApi.list('mouse gamer');

    expect(fetchMock.mock.calls[0][0]).toBe(
      'http://localhost:8080/api/user/products?name=mouse%20gamer',
    );
  });

  it('throws an ApiError with the HTTP status on failure', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(jsonResponse({ message: 'not found' }, 404));
    vi.stubGlobal('fetch', fetchMock);

    await expect(productsApi.get(404)).rejects.toBeInstanceOf(ApiError);
    await expect(productsApi.get(404)).rejects.toMatchObject({ status: 404 });
  });

  it('keeps the validation errors from ErrorResponseDTO', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse(
        {
          message: 'Error de validacion',
          status: 400,
          timestamp: '2026-12-06T15:13:02.554',
          errors: ['Cada producto debe tener minimo 4 fotos'],
        },
        400,
      ),
    );
    vi.stubGlobal('fetch', fetchMock);

    await expect(productsApi.get(1)).rejects.toMatchObject({
      status: 400,
      message: 'Error de validacion',
      errors: ['Cada producto debe tener minimo 4 fotos'],
    });
  });
});

describe('authApi.login', () => {
  it('posts the credentials', async () => {
    const body = {
      username: 'admin',
      email: 'admin@periferiatech.com',
      token: ADMIN_TOKEN,
    };
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(body));
    vi.stubGlobal('fetch', fetchMock);

    await expect(authApi.login('admin', 'Admin1234')).resolves.toEqual(body);

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('http://localhost:8080/api/auth/login');
    expect(init?.method).toBe('POST');
    expect(JSON.parse(String(init?.body))).toEqual({
      username: 'admin',
      password: 'Admin1234',
    });
  });
});

describe('adminProductsApi', () => {
  it('lists all products with the stored bearer token', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse([]));
    vi.stubGlobal('fetch', fetchMock);

    await adminProductsApi.list();

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('http://localhost:8080/api/admin/products');
    expect(bearer(init)).toBe(`Bearer ${ADMIN_TOKEN}`);
  });

  it('encodes the admin name filter', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse([]));
    vi.stubGlobal('fetch', fetchMock);

    await adminProductsApi.list('mouse gamer');

    expect(fetchMock.mock.calls[0][0]).toBe(
      'http://localhost:8080/api/admin/products?name=mouse%20gamer',
    );
  });

  it('creates a product as JSON', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ id: 9 }, 201));
    vi.stubGlobal('fetch', fetchMock);

    await adminProductsApi.create(payload);

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('http://localhost:8080/api/admin/products');
    expect(init?.method).toBe('POST');
    expect(JSON.parse(String(init?.body))).toEqual(payload);
  });

  it('updates a product with PUT', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ id: 9 }));
    vi.stubGlobal('fetch', fetchMock);

    await adminProductsApi.update(9, payload);

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('http://localhost:8080/api/admin/products/9');
    expect(init?.method).toBe('PUT');
  });

  it('deletes a product and resolves without a body', async () => {
    const fetchMock = vi.fn().mockResolvedValue(emptyResponse());
    vi.stubGlobal('fetch', fetchMock);

    await expect(adminProductsApi.remove(9)).resolves.toBeUndefined();

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('http://localhost:8080/api/admin/products/9');
    expect(init?.method).toBe('DELETE');
  });

  it('uploads an image as multipart without a JSON content type', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(
        jsonResponse({ url: 'https://img/1.jpg', publicId: 'products/1' }),
      );
    vi.stubGlobal('fetch', fetchMock);

    const file = new File(['bytes'], 'front.jpg', { type: 'image/jpeg' });
    await adminProductsApi.uploadImage(file);

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('http://localhost:8080/api/admin/image');
    expect(init?.method).toBe('POST');
    expect(init?.body).toBeInstanceOf(FormData);
    const headers = new Headers(init?.headers);
    expect(headers.get('Content-Type')).toBeNull();
    expect(headers.get('Authorization')).toBe(`Bearer ${ADMIN_TOKEN}`);
  });
});

describe('token refresh', () => {
  it('refreshes before sending when the access token is about to expire', async () => {
    const soon = tokenExpiringIn(10);
    const rotated = tokenExpiringIn(1800);
    writeSession({ ...storedSession, token: soon });

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse(refreshResponse(rotated, 'rt-2')))
      .mockResolvedValueOnce(jsonResponse([]));
    vi.stubGlobal('fetch', fetchMock);

    await adminProductsApi.list();

    const [refreshUrl, refreshInit] = fetchMock.mock.calls[0];
    expect(refreshUrl).toBe('http://localhost:8080/api/auth/refreshToken');
    expect(refreshInit?.method).toBe('POST');
    expect(JSON.parse(String(refreshInit?.body))).toEqual({
      refreshToken: 'rt-1',
    });

    const [listUrl, listInit] = fetchMock.mock.calls[1];
    expect(listUrl).toBe('http://localhost:8080/api/admin/products');
    expect(bearer(listInit)).toBe(`Bearer ${rotated}`);
  });

  it('merges the rotated tokens without erasing the stored identity', async () => {
    const rotated = tokenExpiringIn(1800);
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse(refreshResponse(rotated, 'rt-2')))
      .mockResolvedValueOnce(jsonResponse([]));
    vi.stubGlobal('fetch', fetchMock);
    writeSession({ ...storedSession, token: tokenExpiringIn(10) });

    await adminProductsApi.list();

    expect(readSession()).toEqual({
      username: 'admin',
      email: 'admin@periferiatech.com',
      token: rotated,
      refreshToken: 'rt-2',
    });
  });

  it('refreshes once and replays the request after a 401', async () => {
    const rotated = tokenExpiringIn(1800);
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({ message: 'Token invalidado' }, 401))
      .mockResolvedValueOnce(jsonResponse(refreshResponse(rotated, 'rt-2')))
      .mockResolvedValueOnce(jsonResponse([product]));
    vi.stubGlobal('fetch', fetchMock);

    await expect(adminProductsApi.list()).resolves.toEqual([product]);

    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(bearer(fetchMock.mock.calls[2][1])).toBe(`Bearer ${rotated}`);
  });

  it('does not replay twice when the retried request still answers 401', async () => {
    const rotated = tokenExpiringIn(1800);
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({ message: 'Token invalidado' }, 401))
      .mockResolvedValueOnce(jsonResponse(refreshResponse(rotated, 'rt-2')))
      .mockResolvedValueOnce(jsonResponse({ message: 'Token invalidado' }, 401));
    vi.stubGlobal('fetch', fetchMock);

    await expect(adminProductsApi.list()).rejects.toMatchObject({ status: 401 });
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it('clears the session when the refresh token is rejected', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({ message: 'Token invalidado' }, 401))
      .mockResolvedValueOnce(jsonResponse({ message: 'Refresh expirado' }, 401));
    vi.stubGlobal('fetch', fetchMock);

    await expect(adminProductsApi.list()).rejects.toMatchObject({ status: 401 });
    expect(readSession()).toBeNull();
  });

  it('does not refresh when the session has no refresh token', async () => {
    writeSession({
      username: 'admin',
      email: 'admin@periferiatech.com',
      token: ADMIN_TOKEN,
    });
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({ message: 'Token invalidado' }, 401));
    vi.stubGlobal('fetch', fetchMock);

    await expect(adminProductsApi.list()).rejects.toMatchObject({ status: 401 });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('shares a single refresh between concurrent authorized calls', async () => {
    const rotated = tokenExpiringIn(1800);
    writeSession({ ...storedSession, token: tokenExpiringIn(10) });

    let refreshCalls = 0;
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      if (String(input).endsWith('/api/auth/refreshToken')) {
        refreshCalls += 1;
        return jsonResponse(refreshResponse(rotated, 'rt-2'));
      }
      return jsonResponse([]);
    });
    vi.stubGlobal('fetch', fetchMock);

    await Promise.all([adminProductsApi.list(), adminProductsApi.list()]);

    expect(refreshCalls).toBe(1);
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it('shares a single refresh between concurrent 401 replay attempts', async () => {
    const rotated = tokenExpiringIn(1800);
    let refreshCalls = 0;
    const fetchMock = vi.fn(
      async (input: RequestInfo | URL, init?: RequestInit) => {
        if (String(input).endsWith('/api/auth/refreshToken')) {
          refreshCalls += 1;
          return jsonResponse(refreshResponse(rotated, 'rt-2'));
        }
        if (bearer(init) === `Bearer ${ADMIN_TOKEN}`) {
          return jsonResponse({ message: 'Token invalidado' }, 401);
        }
        return jsonResponse([]);
      },
    );
    vi.stubGlobal('fetch', fetchMock);

    await Promise.all([adminProductsApi.list(), adminProductsApi.list()]);

    expect(refreshCalls).toBe(1);
  });

  it('does not refresh with 61 seconds left, but does at 60', async () => {
    writeSession({ ...storedSession, token: tokenExpiringIn(61) });
    const plain = vi.fn().mockResolvedValueOnce(jsonResponse([]));
    vi.stubGlobal('fetch', plain);

    await adminProductsApi.list();

    expect(plain).toHaveBeenCalledTimes(1);
    expect(plain.mock.calls[0][0]).toBe(
      'http://localhost:8080/api/admin/products',
    );

    writeSession({ ...storedSession, token: tokenExpiringIn(60) });
    const refreshing = vi
      .fn()
      .mockResolvedValueOnce(
        jsonResponse(refreshResponse(tokenExpiringIn(1800), 'rt-2')),
      )
      .mockResolvedValueOnce(jsonResponse([]));
    vi.stubGlobal('fetch', refreshing);

    await adminProductsApi.list();

    expect(refreshing.mock.calls[0][0]).toBe(
      'http://localhost:8080/api/auth/refreshToken',
    );
  });

  it('clears the session when the refresh answers a server error', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({ message: 'boom' }, 500));
    vi.stubGlobal('fetch', fetchMock);
    writeSession({ ...storedSession, token: tokenExpiringIn(10) });

    await expect(adminProductsApi.list()).rejects.toBeTruthy();

    expect(readSession()).toBeNull();
  });

  it('keeps the session when the refresh cannot reach the server', async () => {
    const session = { ...storedSession, token: tokenExpiringIn(10) };
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new TypeError('Failed to fetch'));
    vi.stubGlobal('fetch', fetchMock);
    writeSession(session);

    await expect(adminProductsApi.list()).rejects.toBeInstanceOf(TypeError);

    expect(readSession()).toEqual(session);
  });

  it('does not resurrect the session when the refresh lands after logout', async () => {
    const rotated = tokenExpiringIn(1800);
    let release!: (value: Response) => void;
    const pending = new Promise<Response>((resolve) => {
      release = resolve;
    });
    const fetchMock = vi
      .fn()
      .mockImplementationOnce(() => pending)
      .mockResolvedValue(jsonResponse([]));
    vi.stubGlobal('fetch', fetchMock);
    writeSession({ ...storedSession, token: tokenExpiringIn(10) });

    const call = adminProductsApi.list();
    clearSession();
    release(jsonResponse(refreshResponse(rotated, 'rt-2')));

    await expect(call).rejects.toMatchObject({ status: 401 });
    expect(readSession()).toBeNull();
  });

  it('does not overwrite a newer session when the refresh lands after login', async () => {
    const rotated = tokenExpiringIn(1800);
    let release!: (value: Response) => void;
    const pending = new Promise<Response>((resolve) => {
      release = resolve;
    });
    const fetchMock = vi
      .fn()
      .mockImplementationOnce(() => pending)
      .mockResolvedValue(jsonResponse([]));
    vi.stubGlobal('fetch', fetchMock);
    writeSession({ ...storedSession, token: tokenExpiringIn(10) });

    const call = adminProductsApi.list();
    const newer = {
      username: 'other',
      email: 'other@periferiatech.com',
      token: ADMIN_TOKEN,
      refreshToken: 'rt-new',
    };
    writeSession(newer);
    release(jsonResponse(refreshResponse(rotated, 'rt-2')));

    await expect(call).rejects.toMatchObject({ status: 401 });
    expect(readSession()).toEqual(newer);
  });
});
