export type ProductCategory = 'TECLADOS' | 'RATONES' | 'AUDIFONOS' | 'HEADSETS';

export const PRODUCT_CATEGORIES: readonly ProductCategory[] = [
  'TECLADOS',
  'RATONES',
  'AUDIFONOS',
  'HEADSETS',
] as const;

export const CATEGORY_LABELS: Record<ProductCategory, string> = {
  TECLADOS: 'Teclados',
  RATONES: 'Ratones',
  AUDIFONOS: 'Audífonos',
  HEADSETS: 'Headsets',
};

export interface ProductResponse {
  id: number;
  name: string;
  description: string;
  category: ProductCategory;
  price: number;
  quantity: number;
  images: string[];
}

export interface ImageUploadResponse {
  url: string;
  publicId: string;
}

export interface AdminProductResponse {
  id: number;
  name: string;
  description: string;
  price: number;
  images: ImageUploadResponse[];
  quantity: number;
  active: boolean;
  productCategory: ProductCategory;
  createdAt: string;
  updatedAt: string;
}

export interface AdminProductRequest {
  name: string;
  description: string;
  category: ProductCategory;
  price: number;
  quantity: number;
  images: ImageUploadResponse[];
  active: boolean;
}

export interface LoginResponse {
  username: string;
  email: string;
  token: string;
  refreshToken: string;
}

/**
 * `POST /api/auth/refreshToken` reuses `LoginResponseDTO` on the backend, so it
 * sends `username` and `email` as `null` and only `token` / `refreshToken`
 * carry data. Merging is mandatory: storing this object as-is would erase the
 * signed-in identity.
 */
export interface RefreshTokenResponse {
  username: string | null;
  email: string | null;
  token: string;
  refreshToken: string | null;
}

export type CategoryFilter = 'TODOS' | ProductCategory;
