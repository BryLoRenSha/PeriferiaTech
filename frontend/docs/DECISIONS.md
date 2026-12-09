# Technical & Architectural Decisions

Decision log for the PeriferiaTech frontend (`frontend/` directory).

## Decision Summary

| ID | Title | Status |
| --- | --- | --- |
| ADR-001 | Workspace and branch isolation (`frontend/`) | Accepted |
| ADR-002 | Phase 1 scope: public catalog + WhatsApp CTA only | Accepted |
| ADR-003 | Keep `API.md` unchanged as phase-agnostic contract | Accepted |
| ADR-004 | Client-side category filtering and unpaginated list | Accepted |
| ADR-005 | Mandatory `modern-web-guidance` check before UI coding | Accepted |
| ADR-006 | Frontend stack: React + TypeScript + Vite (routing/WhatsApp pending) | Accepted |
| ADR-007 | Brand palette (`#E0FF4F`, `#00272B`) and `ref/` visual mockups | Accepted |
| ADR-008 | Plain CSS with design tokens instead of a utility framework | Accepted |
| ADR-009 | Brand mark rendered as a chartreuse CSS mask | Accepted |
| ADR-010 | One-link card with a stretched overlay; sold-out state rules | Accepted |
| ADR-011 | Verification without a live backend (mock API + screenshots) | Accepted |
| ADR-012 | Admin session in `localStorage` with client-side JWT `role` check | Accepted |
| ADR-013 | Edit screen resolves the product from the admin list endpoint | Accepted |

---

## ADR-001: Workspace and Branch Isolation

- **Status**: Accepted
- **Decision**: Development happens exclusively inside the `frontend/` directory on the `frontend` branch. Backend files outside `frontend/` are not modified from this workspace.
- **Rationale**: Keeps frontend iteration decoupled from the Spring Boot backend while sharing the same repository.

## ADR-002: Phase 1 Scope — Public Catalog + WhatsApp Sales Flow

- **Status**: Accepted
- **Decision**: Phase 1 implements only the public product catalog (`GET /api/user/products`), the product detail page (`GET /api/user/products/{id}`), and a WhatsApp redirect button (`wa.me`) to close sales directly with the seller.
- **Out of scope**: Login/JWT authentication (`/api/auth/**`), admin management (`/api/admin/**`), shopping cart, and payment gateways.
- **Rationale**: Delivers a complete, working storefront showcase without unnecessary complexity or payment integration overhead.

## ADR-003: `API.md` Remains the Unmodified Contract

- **Status**: Accepted
- **Decision**: `API.md` stays untouched as the full, phase-agnostic reference of the backend product API. Phase 1 scope boundaries are documented in `AGENTS.md` and task prompts.
- **Rationale**: Avoids contract drift between backend reality and frontend docs when future phases (such as admin) are enabled.

## ADR-004: Client-Side Category Filtering and Unpaginated List

- **Status**: Accepted
- **Decision**: Load active products from `GET /api/user/products` (with optional `?name=` substring search) and filter by category on the client using the fixed `ProductCategory` enum (`TECLADOS | RATONES | AUDIFONOS | HEADSETS`).
- **Rationale**: Constrained by the backend contract (`API.md` §1, §5, §8): there is no pagination and no dedicated categories endpoint.

## ADR-005: Mandatory `modern-web-guidance` Before UI Implementation

- **Status**: Accepted
- **Decision**: Before writing HTML, CSS, or client-side JS/TS UI code, query `.agents/skills/modern-web-guidance/SKILL.md` via `modern-web-guidance` CLI and follow **Baseline Widely available** as the default browser support target.
- **Rationale**: Prevents outdated DOM/CSS patterns and ensures current accessibility, performance, and fallback practices.

## ADR-006: Frontend Stack, Routing, and WhatsApp Configuration

- **Status**: Accepted
- **Decided**:
  - Use **React + TypeScript + Vite** for the frontend application (`VITE_API_URL` convention per `API.md` §10).
  - Inject the seller WhatsApp number strictly via `VITE_WHATSAPP_NUMBER` (international E.164 digits without `+` or local trunk `0` for `https://wa.me/<VITE_WHATSAPP_NUMBER>` links; keep real values in `.env.local`, never committed to Git).
  - Render out-of-stock products (`quantity === 0`) in **black and white (grayscale)** and **disable** the WhatsApp CTA button in product detail.
  - Use **comp-first** workflow for showcase/landing surfaces (`.impeccable/config.json` -> `"buildPath": "comp"`).
- **Resolved during implementation**:
  - **Client routing**: `react-router-dom` with `/` (catalog) and `/productos/:id` (detail), plus a `*` not-found route.
  - **Catalog state**: search term and category are mirrored in the URL query (`?q=`, `?categoria=`) so the view is shareable and back/forward works.
  - **WhatsApp message template**: `Hola PeriferiaTech, me interesa el producto "<name>" (<$price> USD). ¿Está disponible?`.
  - **When the phone is unset**: the CTA renders disabled, with a development-only hint naming `VITE_WHATSAPP_NUMBER`; nothing is hardcoded.

## ADR-008: Plain CSS with Design Tokens

- **Status**: Accepted
- **Decision**: Style with hand-written CSS split into `tokens.css` (custom properties), `base.css` (reset, focus, motion preferences), and `app.css` (components), imported through `src/styles/index.css`. No Tailwind or CSS-in-JS.
- **Rationale**: The surface is one catalog plus one detail page against a single fixed palette; tokens plus plain CSS keep the cascade readable, avoid a build-time utility layer, and let `DESIGN.md` and `.impeccable/design.json` mirror the same variable names one-to-one.

## ADR-009: Brand Mark as a CSS Mask

- **Status**: Accepted
- **Decision**: `ref/logo.webp` is a black mark on a white plate. It is cropped to its bounding box and converted to an alpha mask (`src/assets/logo-mark.png`), then painted with `background: var(--chartreuse)` + `mask-image`, instead of colouring the raster with a `filter` chain or serving a white plate.
- **Rationale**: The mark must read as chartreuse on the dark ground. A mask keeps the shape exact at any size, drops the white plate without blend-mode hacks, and re-tints instantly if the accent changes. Trade-off: an extra 59.9 kB raster in the bundle until a vector export exists.

## ADR-010: One-Link Card and Sold-Out Treatment

- **Status**: Accepted
- **Decision**: The card title is the only anchor; its `::after` stretches over the whole card so any click navigates, while `Ver detalle` renders as a decorative `span` (`aria-hidden`) whose hover styling is driven by `.card:has(.card__link:hover)`. `quantity === 0` adds `card--soldout`, which grayscales the image, mutes title/price/CTA, and swaps the accent hover bloom for a neutral one; the category pill keeps the brand accent, matching the approved comp.
- **Rationale**: One link per card keeps the tab order and screen-reader output honest (no nested or duplicated links), and the `:has()` selector keeps hover feel tied to real pointer state without JavaScript.

## ADR-011: Verification Without a Live Backend

- **Status**: Accepted
- **Decision**: During implementation the UI was verified against a local throwaway mock of the public API (outside the repo, in the session temp directory) serving `.impeccable/mocks/comp-1.jpg` crops, plus headless-Chromium screenshots at 1376×768 and 390×844.
- **Rationale**: The Spring Boot backend was not running in this environment. Component and page behaviour are pinned by tests (`productsApi` via `fetch` mocks), so the mock only provided visual data. Remaining work: repeat the visual pass against the live API and a real `VITE_WHATSAPP_NUMBER`.

## ADR-012: Admin Session in `localStorage` with a Client-Side JWT Role Check

- **Status**: Accepted
- **Decision**: `POST /api/auth/login` returns `{ username, email, token }`. The token is stored under the `periferiatech.admin.session` key in `localStorage` together with the account fields, and the `role` claim is decoded client-side (base64url payload, no signature verification). A token without `role: "ROLE_ADMIN"` is rejected at login instead of entering the panel.
- **Authority is the status code, not the body**: a missing token returns `403` with an empty body and a valid non-admin token returns `403` with an `ErrorResponseDTO`, so every admin call clears the session and redirects to `/admin/login` on `401`/`403` without trying to parse the response. The login endpoint behaves the same way: wrong credentials are `401` per `API.md` §2, and the earlier build of the backend answered `403` because `SecurityConfig` did not permit the Spring error dispatch and re-filtered every controller `ResponseStatusException` into a `403`; that is fixed, and the client still accepts both codes so either deployment works. The public detail route follows the same rule: `404` per the contract, `403` also accepted, because on an unauthenticated read endpoint both mean "not available".
- **An unparseable token is an uncommitted response, not a status**: with the error dispatch permitted, the JWT filter's own parse and validation exceptions became visible. After the first backend attempt they answered `500`; after the second they answer `200 OK` with `Content-Length: 0`, because the exceptions are handed to a resolver that writes nothing when no handler matches, and the container then commits `200` with no body. Measured for a one-segment string, a three-segment string, a forged payload and a real token with a tampered signature; the controller is never reached, so it is not an authorization bypass, but `response.ok` is `true` and a client that trusts it crashes on the missing payload. The fix belongs on the backend (commit the status explicitly, e.g. `response.sendError(401)`); a client guard against empty payloads is defense in depth, not a substitute.
- **Rationale**: The backend is a stateless JWT API with no refresh flow and no `/me` endpoint, so the stored claims are the only session truth the SPA has. Decoding the payload is presentation logic (which screen to show); real authorization stays on the server, which is why a rejected token only ever results in a cleared session rather than a client-side permission decision.
- **Trade-off**: `localStorage` is readable by any script on the origin, so the token must never be logged and XSS stays a first-order risk. Accepted for a two-role portfolio API with a short token lifetime; a later phase can move to an httpOnly cookie once the backend supports one.

## ADR-013: Edit Screen Resolves the Product from the Admin List Endpoint

- **Status**: Accepted
- **Decision**: The create and edit screens share one form component. Edit mode reads `GET /api/admin/products` and selects the product whose `id` matches the route param, then shows a `Producto no encontrado` state when the id is absent.
- **Rationale**: `API.md` §4/§6 exposes no `GET /api/admin/products/{id}` — only the list, create, full update, and delete. Adding a backend route is outside this feature's scope, and the list is unpaginated and already returns `AdminProductResponseDTO` with the `images[].publicId` pairs the full-replacement `PUT` needs.
- **Cost**: One extra list request per edit visit (the panel list is not cached across routes) and a wrong id costs a full list fetch before the not-found state. Acceptable while the catalog is small; revisit when pagination or an admin detail route appears, or when the list grows enough that selecting a single product from it becomes wasteful.

## ADR-007: Brand Palette & Visual Reference Mockups

- **Status**: Accepted
- **Decision**: Base the UI visual identity on **Chartreuse (`#E0FF4F`)** as the primary accent and **Gun Metal (`#00272B`)** as the primary dark background/surface, following the layout references in `ref/`:
  - `ref/logo.webp` — Brand mouse + orbital ring mark.
  - `ref/catalogo.webp` — Header (logo, category selector, search input) and 4-column dark product grid with chartreuse category badges, prices, and subtle glow borders.
  - `ref/detalle.jpg` — Product detail layout with vertical thumbnail strip (4 images), main preview, description, stock count, and chartreuse CTA button.
- **Scope reconciliation**: `ref/catalogo.webp` and `ref/detalle.jpg` show top-right `Carrito` and `Contacto` links. Per confirmed shape brief, **both are removed from the header** (header keeps only logo + brand, category filter, and search input); the WhatsApp purchase CTA lives **exclusively on the product detail page** (`wa.me`), and catalog cards get a soft chartreuse hover glow. Prices returned by the API and displayed in the UI are in **USD** (matching the `$45.90` mockup style; the `COP` snippet in `API.md` §10 is overridden by this confirmed product rule).
