# PeriferiaTech — Products API

REST contract for the **product** routes, including the DTOs, validation rules,
error shapes and ready-to-use React/TypeScript examples.

> Scope: only the product controllers (`/api/user/products/**`,
> `/api/admin/products/**`) plus the image-upload endpoint that the admin flow
> requires. Auth endpoints are documented only as far as needed to obtain the
> JWT.

---

## 1. Conventions

| Item | Value |
| --- | --- |
| Base URL | `http://localhost:8080` (no context path) |
| Content type | `application/json; charset=UTF-8` (except image upload: `multipart/form-data`) |
| Auth | `Authorization: Bearer <JWT>` header |
| Dates | ISO-8601 UTC strings (`createdAt` / `updatedAt`), e.g. `2026-12-06T15:04:05.123Z` |
| Money | JSON number, 2 decimals (`BigDecimal`), e.g. `149900.00` |
| Pagination | **None** — list endpoints return the full array |
| Field naming | camelCase exactly as declared in the DTOs |

### CORS

Configured in `SecurityConfig`:

| Setting | Value |
| --- | --- |
| Allowed origins (default) | `http://localhost:5173`, `http://localhost:3000`, `http://localhost:4200` (override with `CORS_ALLOWED_ORIGINS`) |
| Allowed methods | `GET, POST, PUT, DELETE, OPTIONS` |
| Allowed headers | `*` (so `Authorization` and `Content-Type` are allowed) |
| Credentials | Not enabled — use the `Authorization` header, not cookies |
| Preflight cache | 3600 s |

---

## 2. Authentication

### `POST /api/auth/login`

Request:

```json
{
  "username": "admin1",
  "password": "<admin password>"
}
```

Response `200`:

```json
{
  "username": "admin1",
  "email": "pruebasig1@example1.com",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJhZG1pbiIsInJvbGUiOiJST0xFX0FETUlOIiwiZXhwIjoxNzY1MDM3NDI1fQ.signature"
}
```

The JWT carries `role: "ROLE_ADMIN"` or `"ROLE_USER"` (claim `role`).
Every `/api/admin/**` route requires **`ROLE_ADMIN`**; every `/api/user/products/**`
route is **public**.

| Situation | Status | Body |
| --- | --- | --- |
| No/invalid token on an admin route | `403` | empty (Spring Security default, no custom entry point) |
| Valid token without `ROLE_ADMIN` | `403` | `ErrorResponseDTO` |
| Wrong credentials on login | `401` | Spring default error JSON |

---

## 3. Error contract

`ErrorResponseDTO` — used by validation errors and access-denied:

```json
{
  "message": "Error de validacion",
  "status": 400,
  "timestamp": "2026-12-06T15:04:05.123",
  "errors": [
    "El nombre de producto es obligatorio",
    "Cada producto debe tener minimo 4 fotos"
  ]
}
```

- `message` / `status` / `timestamp` / `errors[]` (strings, already human-readable).
- `400` → `MethodArgumentNotValidException` (create only — see §6).
- `403` → authenticated but not admin.
- `404` → product not found (Spring default body, not `ErrorResponseDTO`).

---

## 4. Endpoint summary

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/user/products` | public | List **active** products (optional name filter) |
| `GET` | `/api/user/products/{id}` | public | Get one **active** product |
| `GET` | `/api/admin/products` | `ROLE_ADMIN` | List **all** products (active + inactive) |
| `POST` | `/api/admin/products` | `ROLE_ADMIN` | Create product |
| `PUT` | `/api/admin/products/{productId}` | `ROLE_ADMIN` | Full update of a product |
| `DELETE` | `/api/admin/products/{productId}` | `ROLE_ADMIN` | Delete product |
| `POST` | `/api/admin/image` | `ROLE_ADMIN` | Upload one product image (prerequisite) |

---

## 5. Public catalog

### `GET /api/user/products`

Query params:

| Param | Type | Required | Behavior |
| --- | --- | --- | --- |
| `name` | string | no | Case-insensitive substring match. Blank/absent → all active products |

Only products with `active = true` are returned. No pagination, no sorting.

Response `200`:

```json
[
  {
    "id": 1,
    "name": "Teclado Mecanico Redragon Kumara K552",
    "description": "Teclado mecanico compacto TKL con switches Red, retroiluminacion LED roja y estructura de acero.",
    "category": "TECLADOS",
    "price": 149900.00,
    "quantity": 12,
    "images": [
      "https://res.cloudinary.com/periferiatech/image/upload/v1733154021/periferiatech/products/kumara-front.jpg",
      "https://res.cloudinary.com/periferiatech/image/upload/v1733154022/periferiatech/products/kumara-side.jpg",
      "https://res.cloudinary.com/periferiatech/image/upload/v1733154023/periferiatech/products/kumara-back.jpg",
      "https://res.cloudinary.com/periferiatech/image/upload/v1733154024/periferiatech/products/kumara-box.jpg"
    ]
  },
  {
    "id": 4,
    "name": "Audifonos HyperX Cloud II",
    "description": "Diadema con almohadillas de memoria, sonido 7.1 virtual y microfono desmontable.",
    "category": "AUDIFONOS",
    "price": 329900.00,
    "quantity": 7,
    "images": [
      "https://res.cloudinary.com/periferiatech/image/upload/v1733154110/periferiatech/products/cloud2-front.jpg",
      "https://res.cloudinary.com/periferiatech/image/upload/v1733154111/periferiatech/products/cloud2-mic.jpg",
      "https://res.cloudinary.com/periferiatech/image/upload/v1733154112/periferiatech/products/cloud2-cups.jpg",
      "https://res.cloudinary.com/periferiatech/image/upload/v1733154113/periferiatech/products/cloud2-box.jpg"
    ]
  }
]
```

### `GET /api/user/products/{id}`

Path param: `id` (number).

- Returns the product only if it exists **and** `active = true`.
- Otherwise `404` (Spring default error body).

Response `200`:

```json
{
  "id": 1,
  "name": "Teclado Mecanico Redragon Kumara K552",
  "description": "Teclado mecanico compacto TKL con switches Red, retroiluminacion LED roja y estructura de acero.",
  "category": "TECLADOS",
  "price": 149900.00,
  "quantity": 12,
  "images": [
    "https://res.cloudinary.com/periferiatech/image/upload/v1733154021/periferiatech/products/kumara-front.jpg",
    "https://res.cloudinary.com/periferiatech/image/upload/v1733154022/periferiatech/products/kumara-side.jpg",
    "https://res.cloudinary.com/periferiatech/image/upload/v1733154023/periferiatech/products/kumara-back.jpg",
    "https://res.cloudinary.com/periferiatech/image/upload/v1733154024/periferiatech/products/kumara-box.jpg"
  ]
}
```

---

## 6. Admin products

### `GET /api/admin/products`

Query params: same `name` filter as the public list, but **no `active` filter** —
returns active and inactive products.

Response `200`:

```json
[
  {
    "id": 1,
    "name": "Teclado Mecanico Redragon Kumara K552",
    "description": "Teclado mecanico compacto TKL con switches Red, retroiluminacion LED roja y estructura de acero.",
    "price": 149900.00,
    "images": [
      {
        "url": "https://res.cloudinary.com/periferiatech/image/upload/v1733154021/periferiatech/products/kumara-front.jpg",
        "publicId": "periferiatech/products/kumara-front"
      },
      {
        "url": "https://res.cloudinary.com/periferiatech/image/upload/v1733154022/periferiatech/products/kumara-side.jpg",
        "publicId": "periferiatech/products/kumara-side"
      }
    ],
    "quantity": 12,
    "active": true,
    "productCategory": "TECLADOS",
    "createdAt": "2026-11-28T14:02:11.482Z",
    "updatedAt": "2026-12-05T09:41:37.905Z"
  }
]
```

### `POST /api/admin/products`

Body: `AdminRequestDTO`. All validations below run on create (`@Valid`).

| Field | Type | Required | Rules |
| --- | --- | --- | --- |
| `name` | string | yes | `@NotBlank` — "El nombre de producto es obligatorio" |
| `description` | string | yes | `@NotBlank` — "la descripcion del producto es obligatorio" |
| `category` | `ProductCategory` | yes | `TECLADOS \| RATONES \| AUDIFONOS \| HEADSETS` |
| `price` | number | yes | `@NotNull` + `@Positive` (> 0) |
| `quantity` | integer | yes | `@NotNull` + `@Positive` (>= 1). Omitting it → `400` "must not be null" |
| `images` | `ImageUploadResponse[]` | yes | `@Size(min = 4, max = 6)` — 4 to 6 objects |
| `active` | boolean | yes | Primitive `boolean`: omitting it fails deserialization (`400`), it does **not** default to `false`. Send `true` to publish |

Request:

```json
{
  "name": "Mouse Logitech G Pro X Superlight",
  "description": "Mouse inalambrico ultraligero de 63 g con sensor HERO 25K y bateria de hasta 70 horas.",
  "category": "RATONES",
  "price": 529900.00,
  "quantity": 15,
  "images": [
    {
      "url": "https://res.cloudinary.com/periferiatech/image/upload/v1733155001/periferiatech/products/gprox-front.jpg",
      "publicId": "periferiatech/products/gprox-front"
    },
    {
      "url": "https://res.cloudinary.com/periferiatech/image/upload/v1733155002/periferiatech/products/gprox-side.jpg",
      "publicId": "periferiatech/products/gprox-side"
    },
    {
      "url": "https://res.cloudinary.com/periferiatech/image/upload/v1733155003/periferiatech/products/gprox-top.jpg",
      "publicId": "periferiatech/products/gprox-top"
    },
    {
      "url": "https://res.cloudinary.com/periferiatech/image/upload/v1733155004/periferiatech/products/gprox-box.jpg",
      "publicId": "periferiatech/products/gprox-box"
    }
  ],
  "active": true
}
```

Response `201`:

```json
{
  "id": 23,
  "name": "Mouse Logitech G Pro X Superlight",
  "description": "Mouse inalambrico ultraligero de 63 g con sensor HERO 25K y bateria de hasta 70 horas.",
  "price": 529900.00,
  "images": [
    {
      "url": "https://res.cloudinary.com/periferiatech/image/upload/v1733155001/periferiatech/products/gprox-front.jpg",
      "publicId": "periferiatech/products/gprox-front"
    },
    {
      "url": "https://res.cloudinary.com/periferiatech/image/upload/v1733155002/periferiatech/products/gprox-side.jpg",
      "publicId": "periferiatech/products/gprox-side"
    },
    {
      "url": "https://res.cloudinary.com/periferiatech/image/upload/v1733155003/periferiatech/products/gprox-top.jpg",
      "publicId": "periferiatech/products/gprox-top"
    },
    {
      "url": "https://res.cloudinary.com/periferiatech/image/upload/v1733155004/periferiatech/products/gprox-box.jpg",
      "publicId": "periferiatech/products/gprox-box"
    }
  ],
  "quantity": 15,
  "active": true,
  "productCategory": "RATONES",
  "createdAt": "2026-12-06T15:12:44.301Z",
  "updatedAt": "2026-12-06T15:12:44.301Z"
}
```

Validation error `400` example:

```json
{
  "message": "Error de validacion",
  "status": 400,
  "timestamp": "2026-12-06T15:13:02.554",
  "errors": [
    "Cada producto debe tener minimo 4 fotos",
    "El nombre de producto es obligatorio"
  ]
}
```

### `PUT /api/admin/products/{productId}`

- **Full replacement** (PUT semantics): send every field, not just the changed ones.
- Path param: `productId` (number).
- The body **is validated** (`@Valid`), with the same rules as create: missing
  `name`/`description`/`category`/`price`/`quantity`/`images`, fewer than 4 images,
  etc. → `400` with `ErrorResponseDTO`.
- `images`: send the **complete new set** (the URLs you keep must include their
  `publicId`). Any image `publicId` missing from the new list is **deleted from
  Cloudinary**. Sending `images: null` clears all images.
- If the product does not exist → `404`.

Request:

```json
{
  "name": "Mouse Logitech G Pro X Superlight 2",
  "description": "Version 2026: 60 g, sensor HERO 2 y 95 horas de bateria.",
  "category": "RATONES",
  "price": 549900.00,
  "quantity": 10,
  "images": [
    {
      "url": "https://res.cloudinary.com/periferiatech/image/upload/v1733155001/periferiatech/products/gprox-front.jpg",
      "publicId": "periferiatech/products/gprox-front"
    },
    {
      "url": "https://res.cloudinary.com/periferiatech/image/upload/v1733155002/periferiatech/products/gprox-side.jpg",
      "publicId": "periferiatech/products/gprox-side"
    },
    {
      "url": "https://res.cloudinary.com/periferiatech/image/upload/v1733155003/periferiatech/products/gprox-top.jpg",
      "publicId": "periferiatech/products/gprox-top"
    },
    {
      "url": "https://res.cloudinary.com/periferiatech/image/upload/v1733155005/periferiatech/products/gprox-new.jpg",
      "publicId": "periferiatech/products/gprox-new"
    }
  ],
  "active": true
}
```

Response `200`: same shape as the `POST` response (with the updated `updatedAt`).

### `DELETE /api/admin/products/{productId}`

- Returns `200` with an **empty body**.
- Deletes the product and all its Cloudinary images.
- If it does not exist → `404` with `"Producto no encontrado"`.

---

## 7. Image upload (required before create/update)

### `POST /api/admin/image`

`multipart/form-data` with a single part:

| Field | Type | Rules |
| --- | --- | --- |
| `file` | binary | `image/*` content type, max **2 MB** (spring multipart limit) |

Response `200`:

```json
{
  "url": "https://res.cloudinary.com/periferiatech/image/upload/v1733155001/periferiatech/products/gprox-front.jpg",
  "publicId": "periferiatech/products/gprox-front"
}
```

Uploads land in the Cloudinary folder `periferiatech/products`. Errors:

- `400` "no se puede subir una imagen vacia"
- `400` "debe subir una imagen valida"
- `500` "Error al cargar imagen"

Admin flow: **upload 4–6 images → collect `{url, publicId}` → send them in the
product `POST`/`PUT` body**.

---

## 8. Data models

### `ProductCategory`

```text
TECLADOS | RATONES | AUDIFONOS | HEADSETS
```

### `ProductResponseDTO` (public)

| Field | Type |
| --- | --- |
| `id` | number |
| `name` | string |
| `description` | string |
| `category` | `ProductCategory` |
| `price` | number |
| `quantity` | number |
| `images` | string[] — image **URLs** |

### `AdminProductResponseDTO` (admin)

| Field | Type |
| --- | --- |
| `id` | number |
| `name` | string |
| `description` | string |
| `price` | number |
| `images` | `ImageUploadResponse[]` |
| `quantity` | number |
| `active` | boolean |
| `productCategory` | `ProductCategory` |
| `createdAt` | ISO-8601 string |
| `updatedAt` | ISO-8601 string |

### `AdminRequestDTO` (admin create/update body)

| Field | Type | Notes |
| --- | --- | --- |
| `name` | string | not blank |
| `description` | string | not blank |
| `category` | `ProductCategory` | required |
| `price` | number | > 0 |
| `quantity` | integer | not null, > 0 |
| `images` | `ImageUploadResponse[]` | 4–6 (validated on create and update) |
| `active` | boolean | required; send `true` to publish |

### `ImageUploadResponseDTO`

```json
{ "url": "https://...", "publicId": "periferiatech/products/..." }
```

### `ErrorResponseDTO`

| Field | Type |
| --- | --- |
| `message` | string |
| `status` | number |
| `timestamp` | ISO-8601 local date-time string |
| `errors` | string[] |

---

## 9. Known quirks (read before wiring the frontend)

1. **`active` must always be sent.** It is a primitive `boolean` in `AdminRequestDTO`;
   with Jackson 3 (Spring Boot 4) omitting it fails deserialization with `400`
   instead of defaulting to `false`.
2. **`quantity` is `Integer` and `@NotNull`.** Omitting it → `400` "must not be null".
3. **No pagination.** Large catalogs return everything in one response.
4. **Public list hides inactive products**, and the detail endpoint `404`s them.
5. **Missing token → `403` with an empty body** (no custom `authenticationEntryPoint`).
   Decide the redirect to login on the client from the status code, not the body.
6. **`PUT` and `POST` share validation** now, including the 4–6 images rule.

---

## 10. React / TypeScript usage

### Types

```ts
export type ProductCategory = 'TECLADOS' | 'RATONES' | 'AUDIFONOS' | 'HEADSETS';

export interface ImageUploadResponse {
  url: string;
  publicId: string;
}

export interface ProductResponse {
  id: number;
  name: string;
  description: string;
  category: ProductCategory;
  price: number;
  quantity: number;
  images: string[];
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

export interface ApiError {
  message: string;
  status: number;
  timestamp: string;
  errors: string[];
}
```

### API client

```ts
const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8080';

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('token');
  const res = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers: {
      ...(init.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
  });

  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw { status: res.status, ...(body ?? {}) } satisfies Partial<ApiError>;
  }
  return res.status === 204 || res.headers.get('content-length') === '0'
    ? (undefined as T)
    : ((await res.json()) as T);
}

export const productsApi = {
  list: (name?: string) =>
    request<ProductResponse[]>(
      `/api/user/products${name ? `?name=${encodeURIComponent(name)}` : ''}`,
    ),
  get: (id: number) => request<ProductResponse>(`/api/user/products/${id}`),
};

export const adminProductsApi = {
  list: (name?: string) =>
    request<AdminProductResponse[]>(
      `/api/admin/products${name ? `?name=${encodeURIComponent(name)}` : ''}`,
    ),
  create: (payload: AdminProductRequest) =>
    request<AdminProductResponse>('/api/admin/products', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  update: (id: number, payload: AdminProductRequest) =>
    request<AdminProductResponse>(`/api/admin/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  remove: (id: number) =>
    request<void>(`/api/admin/products/${id}`, { method: 'DELETE' }),
  uploadImage: (file: File) => {
    const form = new FormData();
    form.append('file', file);
    return request<ImageUploadResponse>('/api/admin/image', {
      method: 'POST',
      body: form,
    });
  },
};
```

### Catalog component

```tsx
import { useEffect, useState } from 'react';
import { productsApi, type ProductResponse } from './api';

export function ProductGrid({ search = '' }: { search?: string }) {
  const [products, setProducts] = useState<ProductResponse[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    productsApi
      .list(search)
      .then((data) => alive && setProducts(data))
      .catch(() => alive && setError('No se pudieron cargar los productos'));
    return () => {
      alive = false;
    };
  }, [search]);

  if (error) return <p role="alert">{error}</p>;

  return (
    <ul>
      {products.map((p) => (
        <li key={p.id}>
          <img src={p.images[0]} alt={p.name} width={120} loading="lazy" />
          <h3>{p.name}</h3>
          <p>{p.category}</p>
          <strong>{p.price.toLocaleString('es-CO', { style: 'currency', currency: 'COP' })}</strong>
        </li>
      ))}
    </ul>
  );
}
```

### Admin create flow (upload → create)

```tsx
import { adminProductsApi, type ImageUploadResponse, type ProductCategory } from './api';

export async function createProductWithImages(
  form: { name: string; description: string; category: ProductCategory; price: number; quantity: number },
  files: File[],
) {
  if (files.length < 4 || files.length > 6) {
    throw new Error('El producto debe tener entre 4 y 6 imagenes');
  }

  const images: ImageUploadResponse[] = await Promise.all(
    files.map((file) => adminProductsApi.uploadImage(file)),
  );

  return adminProductsApi.create({ ...form, images, active: true });
}
```

---

*Generated from the source of truth: `UserProductController`,
`AdminProductController`, `AdminImgController`, `ProductServiceImpl`,
`Product`, `ImageProduct`, `ProductCategory`, `AdminRequestDTO`,
`AdminProductResponseDTO`, `ProductResponseDTO`, `ImageUploadResponseDTO`,
`ErrorResponseDTO`, `SecurityConfig`, `GlobalExceptionHandler`,
`CustomAccessDeniedHandler`, `application.properties`.*
