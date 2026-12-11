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
| ADR-012 | Admin session in `localStorage` with client-side JWT `role` check | Accepted — refresh flow superseded by ADR-014 |
| ADR-013 | Edit screen resolves the product from the admin list endpoint | Accepted |
| ADR-014 | Client-owned bearer token with silent refresh-token renewal | Accepted |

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
- **Rejected tokens answer `401`**: the JWT filter writes the status itself, because a filter runs before the `DispatcherServlet` and therefore cannot delegate to an exception resolver — an unmatched resolver leaves the response uncommitted, which the container publishes as `200` with no body. Measured 2026-12-09: no token, a one-segment string, a three-segment string, a forged payload and a real token with a tampered signature all answer `401` with an `ErrorResponseDTO`, and a valid token answers `200`. The client maps `401` and `403` to a cleared session plus redirect.
- **Rationale**: When this ADR was written the backend was a stateless JWT API with no refresh flow (ADR-014 adds one) and no `/me` endpoint, so the stored claims were the only session truth the SPA had. Decoding the payload is presentation logic (which screen to show); real authorization stays on the server, which is why a rejected token only ever results in a cleared session rather than a client-side permission decision.
- **Trade-off**: `localStorage` is readable by any script on the origin, so the token must never be logged and XSS stays a first-order risk. Accepted for a two-role portfolio API with a short token lifetime; a later phase can move to an httpOnly cookie once the backend supports one.

## ADR-013: Edit Screen Resolves the Product from the Admin List Endpoint

- **Status**: Accepted
- **Decision**: The create and edit screens share one form component. Edit mode reads `GET /api/admin/products` and selects the product whose `id` matches the route param, then shows a `Producto no encontrado` state when the id is absent.
- **Rationale**: `API.md` §4/§6 exposes no `GET /api/admin/products/{id}` — only the list, create, full update, and delete. Adding a backend route is outside this feature's scope, and the list is unpaginated and already returns `AdminProductResponseDTO` with the `images[].publicId` pairs the full-replacement `PUT` needs.
- **Cost**: One extra list request per edit visit (the panel list is not cached across routes) and a wrong id costs a full list fetch before the not-found state. Acceptable while the catalog is small; revisit when pagination or an admin detail route appears, or when the list grows enough that selecting a single product from it becomes wasteful.

## ADR-014: Client-Owned Bearer Token with Silent Refresh-Token Renewal

- **Status**: Accepted
- **Context**: The access token now lives 30 minutes, and every admin call carried `session.token` from component state. Patching a refresh into that shape leaves the page firing the pre-refresh token for the rest of the session, so the token plumbing itself has to move.
- **Decision**: `src/api/client.ts` owns the bearer. Authorized calls (`adminProductsApi.*`) take no token argument; `request({ auth: true })` reads `readSession()`, refreshes when the access token has ≤ 60 s left, and retries once after a single `401`. All concurrent callers share one in-flight refresh (module-level promise). The refresh posts `{ refreshToken }` to `/api/auth/refreshToken` and **merges** the response, because the backend reuses `LoginResponseDTO` and sends `username`/`email` as `null`. `writeSession`/`clearSession` notify subscribers so `AuthProvider` mirrors a silent rotation, or a dead session, into React state.
- **Failure policy**: any answer from the refresh endpoint means the session is dead — measured 2026-12-10, every bad case (random uuid, non-uuid string, empty string, missing field, expired token, replayed expired token) returns `401` with `ErrorResponseDTO`, so `401`, `403` and any other non-2xx alike are treated the same: the session is cleared and the call rejects, which is exactly the code path the pages already map to logout + redirect. A **transport** failure proves nothing about the token, so the session is kept, the original `TypeError` propagates, and the page offers its `Reintentar` state instead of signing the admin out for a flaky network.
- **Stale-refresh guard**: the refresh captures the refresh token it sent and re-reads the store before writing. If the stored refresh token changed — a logout, or a login with another account, landed while the request was in flight — the response belongs to a session that no longer exists: it is neither written (that would resurrect a logged-out session or overwrite a newer login) nor allowed to clear the current one. It rejects as `401` instead.
- **Guards unchanged**: `RequireAuth` still authenticates on `session !== null`. With refresh in place an expired access token is not a logout reason; only a `401` that survives the refresh attempt is.
- **Trade-off**: a tab with a dead refresh token loses its session on the next call rather than on a timer, and a session persisted before this change has no `refreshToken`, so it degrades to the old "`401` means logout" behaviour until the next login. Both are preferable to a scheduled refresh loop or a hard logout on deploy.

## ADR-015: Description Formatting as a Five-Rule Markdown Subset

- **Status**: Accepted
- **Context**: `Product.description` is one plain-text `TEXT` column edited in a bare `<textarea>`, and the detail page rendered the whole value inside a single `<p>` with no `white-space`, so every `\n` collapsed. The five live products carried 1 042-1 225-character descriptions with 13-19 line breaks and 6-8 paragraphs, all shown as one run-on block. The owner asked for line breaks plus bold and bigger/smaller text.
- **Decision**: `src/lib/markdown.tsx` parses a closed five-rule subset (`**bold**`, `*italic*`, `## title`, `> note`, `- list`) plus blank-line paragraphs and renders React elements. No HTML is ever produced: an injected `<img onerror=...>` becomes visible characters because React escapes every text node. Emphasis requires a non-space character at both ends, so `2 * 3 = 6` and an unterminated `**suelto` stay literal. `.detail__desc` adds `white-space: pre-line` for the single breaks the subset keeps. The same parser exposes `descriptionToPlainText` for the catalog card, whose `line-clamp: 1` preview would otherwise print the markers.
- **Admin surface**: `DescriptionEditor` wraps the textarea in a toolbar (`role="toolbar"`, `focusgroup="toolbar wrap"` with a roving-tabindex fallback, two labelled groups, a vertical separator, `aria-pressed` read from the caret, a suppressed `mousedown` so the textarea keeps its selection) plus a live `Vista previa`. The stored value stays plain text, so `PUT` still sends the same string field.
- **Rejected**: a WYSIWYG/HTML editor (TipTap or Quill + DOMPurify) costs 120-200 kB and adds a stored-XSS surface on every visitor's browser to gain a bold button; and `dangerouslySetInnerHTML` with a regex "sanitizer" is a known bypass class.
- **Trade-off**: the owner writes or clicks markdown instead of Word-style formatting, and descriptions written before this change render as plain paragraphs until someone adds `##` or `**`. Emphasis cannot span a line break, and a description has no links, tables, or images. All acceptable for a catalog that closes sales over WhatsApp.

## ADR-016: An Opt-In Deeper Palette Instead of a Light Theme

- **Status**: Accepted
- **Context**: The owner asked for a dark-mode button next to `Cerrar sesión` in the admin topbar. The app was already dark — a single token set in `src/styles/tokens.css` with `color-scheme: dark` and Gun Metal (`#00272b`) surfaces, and no `prefers-color-scheme` or `data-theme` anywhere. After one clarification the request became a *deeper* variant: near-black with a green cast, around `#040f00`.
- **Decision**: two palettes, both dark. The shipped one stays the default on `:root`, so nobody who never touches the switch sees a change. The deep one is an override at `:root[data-theme='deep']` that redeclares only the surface, line and shadow tokens; ink, chartreuse accents, geometry and type are inherited, so the palette is defined once. `src/lib/theme.ts` owns read/apply/persist/toggle against the `periferiatech:theme` key and degrades to the shipped palette when storage throws. `ThemeToggle` is a shared 36×36 icon button (`src/components/ThemeToggle.tsx`, not admin-specific) rendered in **both** headers — inside `.admin-topbar__session` immediately before the sign-out button, and in the public header inside the `.site-header__tools` wrapper, immediately after the search box, whose `margin-inline-start: auto` and 12 px `gap` pin the pair to the right edge (the owner moved it there so the two right-hand controls read as one group; the toggle's 36 px box centers against the 50 px search input) — carrying `aria-pressed` plus hidden action text (the moon fills with chartreuse when active). Its box rules are scoped as `.theme-toggle.button` so `.button`'s padding and margin never win on stylesheet order. A classic inline script in `index.html` applies the stored attribute during head parsing, before the module bundle, so there is no flash; `storage` events keep other tabs in sync.
- **Rejected**: a light theme (the owner asked for darker, not lighter); a `prefers-color-scheme` branch (both palettes are dark, so the OS preference is not the variable); a three-state system/light/dark control (there is no "system" state that could be deeper, so a two-state switch already reaches both); a React-only theme application without the inline script (that is the flash this change exists to avoid).
- **Contrast measured** on `#040f00`: ink `#eef5f2` 17.68:1, ink-muted `#9db3ae` 8.84:1, ink-faint `#7c938e` 5.98:1, chartreuse `#e0ff4f` 17.31:1. Every value clears the 4.5:1 AA floor for text and none is worse than the shipped palette's own ratios (7.16:1 and 4.85:1 for the two muted inks), so the deeper background does not degrade readability.
- **Trade-off**: the switch lives in the two headers because a preference that restyles the whole site with no visible control on the public pages is a trap — the owner hit exactly that and asked for it to be reachable from the catalog. Because both palettes are dark, `color-scheme: dark` and the `<meta name="color-scheme">` stay correct and native UI (scrollbars, form controls) never flips.

## ADR-007: Brand Palette & Visual Reference Mockups

- **Status**: Accepted
- **Decision**: Base the UI visual identity on **Chartreuse (`#E0FF4F`)** as the primary accent and **Gun Metal (`#00272B`)** as the primary dark background/surface, following the layout references in `ref/`:
  - `ref/logo.webp` — Brand mouse + orbital ring mark.
  - `ref/catalogo.webp` — Header (logo, category selector, search input) and 4-column dark product grid with chartreuse category badges, prices, and subtle glow borders.
  - `ref/detalle.jpg` — Product detail layout with vertical thumbnail strip (4 images), main preview, description, stock count, and chartreuse CTA button.
- **Scope reconciliation**: `ref/catalogo.webp` and `ref/detalle.jpg` show top-right `Carrito` and `Contacto` links. Per confirmed shape brief, **both are removed from the header** (header keeps only logo + brand, category filter, and search input); the WhatsApp purchase CTA lives **exclusively on the product detail page** (`wa.me`), and catalog cards get a soft chartreuse hover glow. Prices returned by the API and displayed in the UI are in **USD** (matching the `$45.90` mockup style; the `COP` snippet in `API.md` §10 is overridden by this confirmed product rule).
