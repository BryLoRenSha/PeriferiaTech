import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError, productsApi } from './client';
import type { ProductResponse } from './types';

const product: ProductResponse = {
  id: 7,
  name: 'Mouse VXE Dragonfly R1',
  description: 'Sensor PAW3395 ultraligero de 49g',
  category: 'RATONES',
  price: 45.9,
  quantity: 12,
  images: ['https://res.cloudinary.com/demo/mouse.webp'],
};

function jsonResponse(body: unknown, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: new Headers({ 'content-type': 'application/json' }),
    json: async () => body,
  } as Response;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('productsApi.list', () => {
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
});

describe('productsApi.get', () => {
  it('requests a single product', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(product));
    vi.stubGlobal('fetch', fetchMock);

    await expect(productsApi.get(7)).resolves.toEqual(product);
    expect(fetchMock.mock.calls[0][0]).toBe(
      'http://localhost:8080/api/user/products/7',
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
});
