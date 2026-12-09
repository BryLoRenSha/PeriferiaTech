# AGENTS.md — PeriferiaTech Frontend

Instructions for any AI agent working in this repository.

## Workspace & Scope Boundaries

- **Directory & Branch**: Work exclusively inside the `frontend/` directory on the `frontend` git branch. Never read, edit, or modify files outside `frontend/`.
- **No Code Before Approval**: Do not scaffold, design UI, or write application code until the user explicitly asks to start implementation.
- **Contract Integrity**: Keep `API.md` unmodified as the single, phase-agnostic backend API contract.
- **Keep Docs Updated**: Update `docs/PROJECT_STATUS.md` when milestones change and log technical choices in `docs/DECISIONS.md`.

## Current Scope (Phase 2 — Public Catalog + Admin Panel)

Build a public product showcase that lets visitors browse active products, inspect a product's details, and start a purchase conversation via WhatsApp — plus an admin surface that replaces the placeholder image URLs with real uploaded photos.

| Area | Status | Notes |
| --- | --- | --- |
| Public catalog list (`GET /api/user/products`) | In scope | Supports optional `?name=` query filter |
| Public product detail (`GET /api/user/products/{id}`) | In scope | Handle `404` for missing or inactive products |
| WhatsApp CTA redirect (`wa.me`) | In scope | Redirects buyer to seller's WhatsApp to close the sale |
| Admin login (`POST /api/auth/login`) | In scope | `ROLE_ADMIN` only; token in `localStorage`, `role` claim decoded client-side |
| Admin product CRUD (`/api/admin/products`) | In scope | List includes inactive rows; create and full-replacement edit share one form |
| Admin image upload (`POST /api/admin/image`) | In scope | `image/*`, max 2 MB, 4–6 images per product |
| Buyer accounts (`ROLE_USER`) | Out of scope | A non-admin login is rejected with a message |
| Shopping cart & payment gateways | Out of scope | Sales close externally via WhatsApp |

## API Contract (`API.md`)

Read only the sections the current work needs:

- **Read**: §1 (Conventions & CORS), §3 (Error contract), §4 (endpoint summary), §5 (Public catalog), §8 (data models), §9 (known quirks), and §10 (TypeScript types and clients).
- **Phase 2 additions**: §2 (Authentication), §6 (Admin products), and §7 (Image upload).

### Key API Facts

- **Base URL**: Configurable via `VITE_API_URL`, defaulting to `http://localhost:8080`.
- **No pagination**: `GET /api/user/products` returns the full array of active products (`active = true`); `GET /api/admin/products` returns active **and** inactive products.
- **No categories endpoint**: Filter categories client-side using the fixed `ProductCategory` enum: `TECLADOS | RATONES | AUDIFONOS | HEADSETS`.
- **Name search**: `?name=<query>` performs a case-insensitive substring match on both product lists (debounce search input on the client).
- **Pricing**: Numeric values represent US Dollars (`USD`) with 2 decimals (note: `API.md` §10 still shows a legacy `COP` example snippet; format prices in `USD`).
- **Detail `404`**: `GET /api/user/products/{id}` returns `404` (Spring's default error body, not `ErrorResponseDTO`) when the product does not exist or has `active = false`. The client also accepts `403` for this case, because a deployment whose `SecurityConfig` does not permit the Spring error dispatch re-filters the `404` into a `403`; on an unauthenticated read endpoint both mean "not available".
- **Admin auth failures are `403` with no token**: a missing token returns `403` with an empty body, and a valid non-admin token returns `403` with `ErrorResponseDTO`. Drive logout and redirect from the status code, never from the body.
- **An unparseable token currently answers `200` with an empty body**: verified live on 2026-12-09 for a one-segment string, a three-segment string, a forged payload and a real token with a tampered signature — every one returns `200 OK`, `Content-Length: 0`, on `/api/admin/products`. The controller is never reached (a `POST` with an empty body created nothing and the product count stayed at 3), so this is not an authorization bypass: it is an uncommitted response. The JWT filter's parse/validation exceptions are handed to a resolver that leaves the response untouched when nothing matches them, and Tomcat then answers `200` with no body. This is the worst possible failure mode for a client because `response.ok` is `true`: `src/api/client.ts` yields `undefined` for the payload and `AdminProductsPage` crashes reading its `length`, leaving `#root` empty, i.e. a blank page with no error state. The fix belongs in the backend: commit the status explicitly (`response.sendError(401)` or a written body) instead of relying on the resolver. `GET /api/user/products/{id}` and `POST /api/auth/login` are unaffected and answer `404`/`401` as documented.
- **No admin detail route**: there is no `GET /api/admin/products/{id}`; the edit screen resolves the product from the admin list (ADR-013).
- **Create/update bodies are `AdminRequestDTO`**: `active` must always be sent, and update is a full replacement, so keep the `publicId` of images that stay and let the backend delete the removed ones.

## Mandatory Web Guidance Workflow

Before writing any HTML, CSS, or client-side JavaScript/TypeScript UI logic:

1. Read `.agents/skills/modern-web-guidance/SKILL.md`.
2. Run focused `search` and `retrieve` queries using `npx -y modern-web-guidance@latest` (or `pnpx`).
3. Assume **Baseline Widely available** features are safe without fallbacks; apply the retrieved guide's fallbacks for newer features unless a stricter browser policy is added here.

## Documentation References

- `API.md` — Backend REST contract and DTO definitions.
- `docs/PROJECT_STATUS.md` — Current project state, pending deliverables, and blockers.
- `docs/DECISIONS.md` — Architectural and technical decision log.
