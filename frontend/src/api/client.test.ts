import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError, adminProductsApi, authApi, productsApi } from './client';
import type { AdminProductRequest, ProductResponse } from './types';
import { ADMIN_TOKEN } from '../test/token';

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
  it('lists all products with the bearer token', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse([]));
    vi.stubGlobal('fetch', fetchMock);

    await adminProductsApi.list(ADMIN_TOKEN);

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('http://localhost:8080/api/admin/products');
    expect(new Headers(init?.headers).get('Authorization')).toBe(
      `Bearer ${ADMIN_TOKEN}`,
    );
  });

  it('encodes the admin name filter', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse([]));
    vi.stubGlobal('fetch', fetchMock);

    await adminProductsApi.list(ADMIN_TOKEN, 'mouse gamer');

    expect(fetchMock.mock.calls[0][0]).toBe(
      'http://localhost:8080/api/admin/products?name=mouse%20gamer',
    );
  });

  it('creates a product as JSON', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ id: 9 }, 201));
    vi.stubGlobal('fetch', fetchMock);

    await adminProductsApi.create(ADMIN_TOKEN, payload);

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('http://localhost:8080/api/admin/products');
    expect(init?.method).toBe('POST');
    expect(JSON.parse(String(init?.body))).toEqual(payload);
  });

  it('updates a product with PUT', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ id: 9 }));
    vi.stubGlobal('fetch', fetchMock);

    await adminProductsApi.update(ADMIN_TOKEN, 9, payload);

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('http://localhost:8080/api/admin/products/9');
    expect(init?.method).toBe('PUT');
  });

  it('deletes a product and resolves without a body', async () => {
    const fetchMock = vi.fn().mockResolvedValue(emptyResponse());
    vi.stubGlobal('fetch', fetchMock);

    await expect(adminProductsApi.remove(ADMIN_TOKEN, 9)).resolves.toBeUndefined();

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
    await adminProductsApi.uploadImage(ADMIN_TOKEN, file);

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('http://localhost:8080/api/admin/image');
    expect(init?.method).toBe('POST');
    expect(init?.body).toBeInstanceOf(FormData);
    const headers = new Headers(init?.headers);
    expect(headers.get('Content-Type')).toBeNull();
    expect(headers.get('Authorization')).toBe(`Bearer ${ADMIN_TOKEN}`);
  });
});
