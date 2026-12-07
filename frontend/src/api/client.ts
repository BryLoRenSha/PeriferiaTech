import type { ProductResponse } from './types';

const DEFAULT_BASE_URL = 'http://localhost:8080';

export const API_BASE_URL = (
  import.meta.env.VITE_API_URL || DEFAULT_BASE_URL
).replace(/\/+$/, '');

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request<T>(path: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: { Accept: 'application/json' },
    signal,
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as {
      message?: string;
    } | null;
    throw new ApiError(
      response.status,
      body?.message ?? `Request failed with status ${response.status}`,
    );
  }

  return (await response.json()) as T;
}

export const productsApi = {
  list: (name?: string, signal?: AbortSignal) =>
    request<ProductResponse[]>(
      `/api/user/products${
        name ? `?name=${encodeURIComponent(name)}` : ''
      }`,
      signal,
    ),
  get: (id: number, signal?: AbortSignal) =>
    request<ProductResponse>(`/api/user/products/${id}`, signal),
};
