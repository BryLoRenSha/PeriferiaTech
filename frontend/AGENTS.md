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
- **Auth failures answer `401`**: a missing, malformed or expired token returns `401` with an `ErrorResponseDTO` (`{"errors":[...],"message":...}`); a missing token carries Spring's `Full authentication is required to access this resource` message and a malformed or tampered one carries `Token invalidado`. Measured 2026-12-09 for no token, a one-segment string, a three-segment string, a forged payload and a real token with a tampered signature, while a valid token returns `200`. A valid **non-admin** token is documented as `403` with `ErrorResponseDTO` but not verified here, because the database has no `ROLE_USER` account. Map `401` and `403` alike to a cleared session plus redirect, and drive that from the status code, never from the body.
- **Refresh tokens (measured 2026-12-10 against the running backend)**: `POST /api/auth/refreshToken` with `{"refreshToken":"<uuid>"}` answers `200` with the reused `LoginResponseDTO` — `{"username":null,"email":null,"token":"<jwt>","refreshToken":"<same uuid>"}`. The identity fields are `null`, so a refresh response must be **merged** into the stored session; storing it as-is wipes `username`/`email` and the admin header renders `null`. The access token payload is `{sub, role, exp}` with `exp` 30 min ahead, so two refreshes inside the same second return a byte-identical token. The refresh token is **not rotated** and its 7-day window is fixed at login (`expiryDate = now + 604800000`), so an active admin is signed out on day 7. The build briefly used a **60-second** window (`plusMillis(60000) //604800000`) to test expiry; the owner reverted it to 7 days once that testing finished, and the same `200`-after-65 s probe still passes, so the client behaves the same either way and only the lifetime changed.
- **A dead refresh token answers `401` with `ErrorResponseDTO`**: measured 2026-12-10 for a random uuid, a non-uuid string, an empty string, a missing field, an expired token and a replay of an already-expired one — every case returns `{"errors":[...],"message":"error de autenticacion","status":401}`, because `AuthController.refreshToken` and `RefreshTokenServiceImpl.verifyExpiration` throw `BadCredentialsException`, which `CustomAuthenticationEntryPoint` renders. The expired message is `<token>El token ha expirado` and the unknown one is `refresh token no se encuentra en la base de datos`. `verifyExpiration` deletes the expired row before throwing, so an expired token is gone by the second attempt and answers the "not found" message. The client treats any answer from that endpoint as a dead session (clears it) and a transport failure as no information (keeps it).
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
