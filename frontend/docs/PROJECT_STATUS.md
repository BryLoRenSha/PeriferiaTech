# Project Status — PeriferiaTech Frontend

**Current Stage**: Phase 2 implemented — public catalog and product detail (Phase 1)
plus the admin login and product panel (Phase 2), all inside `frontend/` on the
`frontend` branch.

## Implemented

| Area | Result |
| --- | --- |
| Stack | React 19 + TypeScript + Vite 6, React Router 7, Vitest + Testing Library |
| Catalog `/` | 4-column intrinsic grid (`auto-fill, minmax(250px, 1fr)`), 300 ms debounced name search, client-side category filter, URL-synced state |
| Product detail `/productos/:id` | Thumbnail rail (hidden for single-image products), main gallery with a `2×` pointer-following hover zoom, USD price, stock, WhatsApp CTA, unavailable and error states (`403` from the API counts as unavailable) |
| Header | Logo mark + `Periferia`/`Tech` wordmark, category select, search; sticky on desktop, static on mobile |
| Sold out (`quantity === 0`) | Grayscale image, muted price/CTA, `Agotado` badge on card; disabled `Sin stock` action on detail |
| Styling | Plain CSS + design tokens in `src/styles/` (no Tailwind) |
| Login `/admin/login` | `POST /api/auth/login`, session in `localStorage` under `periferiatech.admin.session`, client-side `role` claim check, `Mostrar`/`Ocultar` password toggle, inline field errors with focus management |
| Route protection | `RequireAuth` guards every `/admin/**` route except `/admin/login`; admin pages sign out and redirect on `401`/`403` read from the status code (empty body for a missing or invalid token) |
| Admin list `/admin/productos` | `GET /api/admin/products` with 300 ms debounced `?name=`, active **and** inactive rows, thumbnails, USD price, stock, `Activo`/`Inactivo` badges, semantic table that stacks via a container query below 760px |
| Admin delete | `DELETE /api/admin/products/{id}` behind a native `<dialog>` confirmation (`showModal()`, `autofocus` on Cancel, `::backdrop`) |
| Admin create/edit `/admin/productos/nuevo`, `/admin/productos/:id/editar` | Shared form for `POST`/`PUT /api/admin/products`, `active` always sent, image upload through `POST /api/admin/image` with `image/*` + 2 MB checks and a 4–6 image rule, kept `publicId`s preserved on edit, success flash on return |
| Document title | `useDocumentTitle` writes `<page> — PeriferiaTech` per route (product name on detail, `Producto no disponible` when it is not, `Productos`, `Nuevo producto`, `Editar producto`, `Iniciar sesión`, `Página no encontrada`); the catalog keeps the `index.html` title |
| Docs | `DESIGN.md` (admin surface), `.impeccable/design.json`, `docs/DECISIONS.md` (ADR-012, ADR-013), `AGENTS.md`, `odd/tasks/*.md` |

## Verification

- `npx vitest run` → 12 files / 69 tests passing (session helpers, API client,
  public catalog and detail, USD/WhatsApp utilities, route guard, login page,
  admin list + delete, admin form validation + upload + create, document titles).
- `npx tsc -b` → clean.
- `npx vite build` → success (`dist/` ≈ 299 kB JS / 93 kB gzip, 24 kB CSS).
- Phase 1 visual pass: screenshots at 1376×768 and 390×844 against
  `.impeccable/mocks/comp-1.jpg` and `ref/detalle.jpg`.
- Phase 2 live pass (backend on `:8080`, Vite on `:5173`): login with a real
  `ROLE_ADMIN` account → `200` + JWT, `GET /api/admin/products` with that token →
  `200` with 4 products, garbage token → `403`, and the owner exercised the
  browser flow end to end (login → panel → edit → image upload).
- Phase 2 rendered pass with a headless Edge capture (CDP, session seeded from a
  real login) at 1376×900 and 390×844: login card, admin list (desktop, stacked
  mobile table, active badges), and the edit form with its real 4-image grid and
  loaded field values. Two defects it exposed were fixed: placeholder `ejemplo.com`
  URLs rendered the broken-image glyph (now degrade to the empty tile), and the
  category select had no dropdown indicator (now a chartreuse chevron).
- Phase 2 owner-feedback pass: the delete confirmation `<dialog>` is centered
  (the global `margin: 0` reset had cancelled the UA's `margin: auto`, measured
  at x=468/y=343 in 1376×900) and the product detail main image magnifies `2×`
  around the pointer on hover, disabled on touch via `@media (hover: hover)`.
- Per-route titles verified live over CDP with the backend up: catalog, product
  detail (product name), unavailable product, login, admin list, create form,
  edit form and the 404 route all report their own title, including a
  client-side navigation from the catalog to a card (`VXE Dragonfly R1 SE+ —
  PeriferiaTech`).
- That pass exposed a backend contract deviation, confirmed against the live API
  and the backend source: `SecurityConfig` never permits the Spring error
  dispatch, so every controller `ResponseStatusException` is re-filtered through
  `/error` and answered `403`. Measured: `GET /api/user/products/{id}` answers
  `403` for ids 2, 3, 6, 9999 and 99999 while 1, 4 and 5 answer `200`, and
  `API.md` §5 documents `404`. The detail page now treats `403` as unavailable.

## Configuration

| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_API_URL` | `http://localhost:8080` | Backend base URL for `/api/user/**`, `/api/auth/**` and `/api/admin/**` |
| `VITE_WHATSAPP_NUMBER` | _(empty)_ | Seller phone in digits for `wa.me`; the CTA stays disabled with a dev hint until set |

## Pending / Next Phase

- Set `VITE_WHATSAPP_NUMBER` in the real deployment environment and verify the
  `wa.me` handoff on a phone.
- Replace the placeholder `https://ejemplo.com/**` image URLs on products 1, 4 and
  5 with real uploads from the panel; until then they show the empty tile.
- Backend contract fix (owned by the API side, out of this workspace): permit the
  Spring error dispatch (`GET /error` or the `ERROR` dispatcher type) in
  `SecurityConfig`. Until then every controller error is answered `403`: login
  answers `403` instead of the documented `401`, and the public detail answers
  `403` instead of the documented `404`. The client accepts both, so this is a
  contract-accuracy issue, not a functional one.
- Optional: give the product detail gallery an empty-image treatment (only the
  catalog card and the admin table have one today).
- Optional: replace the header logo mask with a vector export to drop the
  59.9 kB `logo-mark.png`.
- Optional: add `GET /api/admin/products/{id}` so the edit screen stops reading
  the full list (see ADR-013).
- Deferred to later phases: cart and payment gateways.

## Existing Assets

| File | Purpose | Status |
| --- | --- | --- |
| `API.md` | Backend REST contract for public, auth and admin routes | Ready (read-only contract) |
| `PRODUCT.md` | Impeccable product truth and constraints | Ready |
| `DESIGN.md` | Design system capture (tokens + rules + admin surface) | Created |
| `.impeccable/design.json` | Design sidecar (ramps, shadows, motion, components) | Created |
| `.impeccable/mocks/comp-1.jpg` | Approved catalog comp | Ready |
| `ref/` | Brand logo and catalog/detail references | Ready |
| `odd/tasks/public-catalog-frontend.md` | ODD feature document, Phase 1 (specs, tasks, log) | Closed |
| `odd/tasks/admin-login-panel.md` | ODD feature document, Phase 2 (specs, tasks, log) | Living |

## Explicitly Out of Scope (current phases)

- Buyer accounts and self-service registration (`ROLE_USER` gets no UI; a
  non-admin login is rejected with a message).
- Password reset, refresh tokens, or server-side session revocation.
- Shopping cart, checkout flows, or online payment gateways — sales close in
  WhatsApp.
