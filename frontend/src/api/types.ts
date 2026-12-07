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

export type CategoryFilter = 'TODOS' | ProductCategory;
