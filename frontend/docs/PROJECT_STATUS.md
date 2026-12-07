# Project Status — PeriferiaTech Frontend

**Current Stage**: Phase 1 implemented — public catalog and product detail SPA
built, tested, and visually verified (`frontend` branch, `frontend/` directory only).

## Implemented

| Area | Result |
| --- | --- |
| Stack | React 19 + TypeScript + Vite 6, React Router, Vitest + Testing Library |
| Catalog `/` | 4-column intrinsic grid (`auto-fill, minmax(250px, 1fr)`), 300 ms debounced name search, client-side category filter, URL-synced state |
| Product detail `/productos/:id` | Thumbnail rail (hidden for single-image products), main gallery, USD price, stock, WhatsApp CTA, `404` and error states |
| Header | Logo mark + `Periferia`/`Tech` wordmark, category select, search; sticky on desktop, static on mobile |
| Sold out (`quantity === 0`) | Grayscale image, muted price/CTA, `Agotado` badge on card; disabled `Sin stock` action on detail |
| Styling | Plain CSS + design tokens in `src/styles/` (no Tailwind) |
| Docs | `DESIGN.md`, `.impeccable/design.json`, `docs/DECISIONS.md`, `odd/tasks/public-catalog-frontend.md` |

## Verification

- `npx vitest run` → 5 files / 23 tests passing (API client, USD formatting,
  WhatsApp URL builder, product card, catalog page behavior).
- `npx tsc -b` → clean.
- `npx vite build` → success (`dist/` ≈ 274 kB JS, 14.6 kB CSS, Archivo woff2 subsets).
- Rendered screenshots verified at 1376×768 and 390×844 against
  `.impeccable/mocks/comp-1.jpg` and `ref/detalle.jpg`
  (`.impeccable/review/desktop.png`, `mobile.png`, `detail.png`, `detail-soldout.png`).

## Configuration

| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_API_URL` | `http://localhost:8080` | Backend base URL for `/api/user/products` |
| `VITE_WHATSAPP_NUMBER` | _(empty)_ | Seller phone in digits for `wa.me`; the CTA stays disabled with a dev hint until set |

## Pending / Next Phase

- Set `VITE_WHATSAPP_NUMBER` in the real deployment environment and verify the
  `wa.me` handoff on a phone.
- Backend-dependent check: catalog and detail against the live API (the visual
  pass used a local mock server serving `.impeccable/mocks/comp-1.jpg` crops).
- Optional: replace the header logo mask with a vector export to drop the
  59.9 kB `logo-mark.png`.
- Deferred to later phases: authentication, admin CRUD with image upload,
  cart, and payment gateways.

## Existing Assets

| File | Purpose | Status |
| --- | --- | --- |
| `API.md` | Backend REST contract for product routes | Ready (read-only contract) |
| `PRODUCT.md` | Impeccable product truth and constraints | Ready |
| `DESIGN.md` | Design system capture (tokens + rules) | Created |
| `.impeccable/design.json` | Design sidecar (ramps, shadows, motion, components) | Created |
| `.impeccable/mocks/comp-1.jpg` | Approved catalog comp | Ready |
| `ref/` | Brand logo and catalog/detail references | Ready |
| `odd/tasks/public-catalog-frontend.md` | ODD feature document (specs, tasks, log) | Living |

## Explicitly Out of Scope (Phase 1)

- User or admin authentication (`/api/auth/login`).
- Admin dashboard, product creation/editing/deletion, or image upload (`/api/admin/**`).
- Shopping cart, checkout flows, or online payment gateways.
