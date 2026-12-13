# Project Status — PeriferiaTech Frontend

**Current Stage**: Phase 2 implemented — public catalog and product detail (Phase 1)
plus the admin login and product panel (Phase 2), all inside `frontend/` on the
`frontend` branch.

## Implemented

| Area | Result |
| --- | --- |
| Stack | React 19 + TypeScript + Vite 6, React Router 7, Vitest + Testing Library |
| Catalog `/` | 4-column intrinsic grid (`auto-fill, minmax(250px, 1fr)`), 300 ms debounced name search, client-side category filter, URL-synced state |
| Product detail `/productos/:id` | Thumbnail rail (hidden for single-image products), main gallery with a `2×` pointer-following hover zoom, USD price, stock, `Comprar` CTA with a caption naming the WhatsApp redirect, unavailable and error states (`404` for a missing or inactive product, and `403` accepted for the same case) |
| Header | Logo mark + `Periferia`/`Tech` wordmark, category select, search; sticky on desktop, static on mobile |
| Description formatting | `src/lib/markdown.tsx` parses a five-rule subset (`**bold**`, `*italic*`, `## title`, `> note`, `- list`) into React elements, never HTML, so a description keeps its line breaks and emphasis on the detail page; catalog cards print a syntax-free excerpt from the same parser. Admin gets a toolbar (single tab stop, `aria-pressed`, arrow keys) over a plain textarea plus a live preview |
| Sold out (`quantity === 0`) | Grayscale image, muted price/CTA, `Agotado` badge on card; disabled `Sin stock` action on detail |
| Styling | Plain CSS + design tokens in `src/styles/` (no Tailwind) |
| Deep theme | Opt-in second palette (`<html data-theme="deep">`) of near-black green surfaces (`#040f00`), toggled by a 36×36 moon button in **both** headers (next to `Cerrar sesión` in the admin topbar, immediately after the search box on the public catalog); the shipped palette stays the default, the choice persists in `localStorage` (`periferiatech:theme`) and an inline `index.html` script applies it before first paint |
| Login `/admin/login` | `POST /api/auth/login`, session in `localStorage` under `periferiatech.admin.session`, client-side `role` claim check, `Mostrar`/`Ocultar` password toggle, inline field errors with focus management |
| Route protection | `RequireAuth` guards every `/admin/**` route except `/admin/login`; admin pages sign out and redirect on `401`/`403` read from the status code (empty body for a missing or invalid token) |
| Silent token refresh | `src/api/client.ts` owns the bearer: refreshes when the access token has ≤ 60 s left, retries an authorized call once after a `401`, single-flight across concurrent calls, merges the refresh response (`username`/`email` arrive `null`), ignores a refresh that lands after a logout or a newer login, and clears the session only when the refresh itself fails |
| Admin list `/admin/productos` | `GET /api/admin/products` with 300 ms debounced `?name=`, active **and** inactive rows, thumbnails, USD price, stock, `Activo`/`Inactivo` badges, semantic table that stacks via a container query below 760px |
| Admin delete | `DELETE /api/admin/products/{id}` behind a native `<dialog>` confirmation (`showModal()`, `autofocus` on Cancel, `::backdrop`) |
| Admin create/edit `/admin/productos/nuevo`, `/admin/productos/:id/editar` | Shared form for `POST`/`PUT /api/admin/products`, `active` always sent, image upload through `POST /api/admin/image` with `image/*` + 2 MB checks and a 4–6 image rule, kept `publicId`s preserved on edit, success flash on return |
| Document title | `useDocumentTitle` writes `<page> — PeriferiaTech` per route (product name on detail, `Producto no disponible` when it is not, `Productos`, `Nuevo producto`, `Editar producto`, `Iniciar sesión`, `Página no encontrada`); the catalog keeps the `index.html` title |
| Docs | `DESIGN.md` (admin surface), `.impeccable/design.json`, `docs/DECISIONS.md` (ADR-012 to ADR-016), `AGENTS.md`, `odd/tasks/*.md` |

## Verification

- `npx vitest run` → 17 files / 123 tests passing (session helpers, API client
  including proactive and reactive token refresh and its stale-response guard,
  public catalog and detail, the description parser and its catalog excerpt,
  the admin description editor, the theme helpers, the theme toggle and its
  presence plus behaviour in the public header, USD/WhatsApp utilities, route guard,
  login page, admin list + delete, admin form validation + upload + create,
  document titles).
- `npx tsc -b` → clean.
- `npx vite build` → success (`dist/` ≈ 307.8 kB JS / 96.3 kB gzip, 27.6 kB CSS).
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
- That pass exposed a backend contract deviation whose root cause was on the
  backend: `SecurityConfig` never permitted the Spring error dispatch, so every
  controller `ResponseStatusException` was re-filtered through `/error` and
  answered `403` (measured: ids 2, 3, 6, 9999 and 99999 answered `403` while 1, 4
  and 5 answered `200`, where `API.md` §5 documents `404`).
- The API owner corrected that and the fix was re-verified against the running
  backend: `GET /api/user/products/{id}` answers `404` for ids 2, 3, 6 and 9999,
  `POST /api/auth/login` answers `401` for wrong credentials (with Spring's
  default error body), a missing token still answers `403`, and a valid token
  still returns the product list. A rendered CDP pass confirmed the UI follows:
  `/productos/9999` renders `Producto no disponible` with its own title, the login
  screen shows `Usuario o contraseña incorrectos.`, and the panel lists its rows.
- A third backend pass closed the gap: the JWT filter now writes the status
  itself. Measured 2026-12-09 — no token, a one-segment string, a three-segment
  string, a forged payload and a real token with a tampered signature all answer
  `401` with an `ErrorResponseDTO` (`Token invalidado` for the malformed ones),
  while a valid token answers `200`. A rendered CDP pass confirmed the client
  follows: a stored garbage token now clears the session and lands on
  `/admin/login` instead of blanking the panel, and a real token renders the
  table. Note that "no token" moved from `403` to `401` in this pass; the client
  maps both to a cleared session plus redirect.
- Refresh-token live pass (backend on `:8080`, Vite on `:5173`, headless Edge over
  CDP). Measured 2026-12-10: `POST /api/auth/refreshToken` answers `200` with
  `{"username":null,"email":null,"token":"<jwt>","refreshToken":"<same uuid>"}`,
  the access token carries `exp` 30 min ahead and its payload is
  `{sub, role, exp}`, and the refresh token is **not** rotated. Every dead-token
  case now answers **`401`** with `ErrorResponseDTO` — random uuid, non-uuid
  string, empty string, missing field, expired token and a replay of an
  already-expired one (the expired row is deleted before the throw, so the replay
  reports "not found") — after the owner replaced the two bare `RuntimeException`s
  with `BadCredentialsException`. The refresh window is currently **60 seconds**
  (`plusMillis(60000) //604800000`), a temporary testing setting to revert to the
  7-day window before shipping. In the browser: logging in stores all four session
  fields and renders the 3-row panel; after corrupting the stored access token and
  reloading `/admin/productos`, the client refreshed, replayed the call and
  rendered the same 3 rows with `username` still `admin3` and a fresh 30-minute
  token, proving the merge and the replay end to end without a redirect to the
  login. With the refresh token expired and the access token corrupted the client
  refreshed, received `401`, cleared the session and landed on `/admin/login` with
  empty storage — the dead-session path end to end.
- Description formatting verified live 2026-12-11 (backend on `:8080`, Vite on
  `:5173`, headless Edge over CDP). The public detail for product 1 renders
  `.detail__desc` as a `div` with `white-space: pre-line` and **7 paragraphs**
  where the single `<p>` used to collapse the whole value into one; no `##` or
  `**` leaks, all 5 catalog cards print a syntax-free excerpt, and the admin
  create form renders the toolbar (`role="toolbar"`, `focusgroup="toolbar wrap"`,
  `aria-controls`, two labelled groups and a vertical separator) with a preview
  that produced `H2`/`P`/`BLOCKQUOTE`/`UL` for
  `## Especificaciones` + `**Sensor**` + `> Garantía` + `- Peso`. Clicking
  Negrita over a selection produced `**Sensor**` with `aria-pressed="true"`,
  focus stayed in the textarea, and clicking it again with the caret inside
  restored the plain text, so the suppressed `mousedown` keeps the selection.
  A real form login with the account `API.md` §2 now documents (`admin1`,
  `POST /api/auth/login` → `200` with `username`/`email`/`token`/`refreshToken`)
  reached the 5-row panel and the edit form for product 1, which loaded its
  description into the toolbar and preview; bold toggled both ways there and
  nothing was submitted. The pair §2 used to list (`admin@periferiatech.com` /
  `Admin1234`) answers `401`, so the contract was corrected rather than the reader
  being left to guess.
- The owner then saved a formatted description for product 1 from the panel, so
  that is the first real formatted value in the database. Re-checked on the live
  data, where all five descriptions now carry `**` runs (10-12 markers each):
  each of the five details renders 6-8 paragraphs and 5-6 `<strong>` runs with no
  literal markers, and every catalog card prints the same text flattened and
  marker-free.
- Deep theme verified live 2026-12-11 (backend on `:8080`, Vite on `:5173`, headless
  Edge over CDP, real form login as `admin1`). The toggle renders 36×36 inside
  `.admin-topbar__session` as the sibling right before `Cerrar sesión`, with
  `aria-pressed="false"` and the accessible name `Activar modo oscuro profundo`.
  One click set `<html data-theme="deep">`, wrote `periferiatech:theme=deep`, flipped
  `aria-pressed` to `true` with the name `Desactivar modo oscuro profundo`, and moved
  `--gunmetal-900` from `#00272b` to `#040f00`; `body` computed
  `rgb(4, 15, 0)` and the topbar `linear-gradient(rgb(11, 29, 4), rgb(5, 15, 1))`.
  The public catalog and the product detail inherited it with no toggle visible
  there, the detail still rendered its 7 paragraphs and 6 `<strong>` runs with no
  literal markers, and a reload kept the theme (`data-theme="deep"` observed while
  `document.readyState` was still `interactive`). `dist/index.html` places the inline
  script on line 8 and the module bundle on line 21, so the attribute lands during
  head parsing. Contrast on `#040f00`: ink 17.68:1, ink-muted 8.84:1, ink-faint
  5.98:1 — none below the shipped palette's own 7.16:1 / 4.85:1. The capture also
  caught a real defect: the icon measured 6×18 instead of 18×18 because
  `.button--small`'s `padding: 8px 14px` is declared after the toggle block at equal
  specificity and won, leaving a 6 px content box; scoping the box rules to
  `.admin-topbar .theme-toggle` with `padding: 0` fixed it, re-measured at 18×18 in
  both states.
- Catalog switch added the same day after the owner pointed out the control only
  existed in the panel while the preference restyled the whole site. `ThemeToggle`
  moved out of `components/admin/` to `components/`, and the public header renders
  it. The owner then asked for it to sit immediately right of the search box rather
  than between the category filter and the search, so `.site-header__inner` now
  holds `brand → select → .site-header__tools`, and that wrapper owns the row with
  `display: flex`, `gap: 12px` and `margin-inline-start: auto`, carrying the
  `search` form plus the toggle; the auto margin moved from `.search` to the
  wrapper. Measured live at 1360×940: `brand` at x=76, select 192×50 at x=421,
  search 299×50 at x=937, toggle 36×36 at x=1248 — 12 px after the search, its
  right edge flush with the container's inner edge (1284) — every center at y=64
  and `scrollWidth - clientWidth = 0`. At 390×844 the wrapper wraps as a
  `flex: 1 1 100%` row below `brand` and `select`: the search flexes to 298×50 and
  the 36×36 toggle sits 12 px to its right, its center at y=163, with no
  horizontal overflow; at 761×800 (the last desktop-width step before the
  breakpoint) everything still fits one row at 210 px of search. Clicking it on the
  catalog set `data-theme="deep"`, moved the body to `rgb(4, 15, 0)` and wrote the
  stored key, and the admin topbar kept the same 36×36 box and pressed state.
  Because the component is shared, its box rules became `.theme-toggle.button`
  (dropping `button--small`, whose later `padding` was the earlier 6 px bug) so
  neither stylesheet's order can shrink it again.
- Purchase CTA verified live 2026-12-11 with the backend and Vite both up: the
  product-detail anchor reads `Comprar por WhatsApp` and points at
  `https://wa.me/593994594313?text=…` — the E.164 form for the seller's
  `0994594313`, with the trunk zero that `wa.me` rejects already dropped — carrying
  the product name and USD price percent-encoded in the message. Measured at
  1360×940 and 390×844: 553 px and 346 px wide, 58 px tall, one line at both, and
  `scrollWidth - clientWidth = 0`. The disabled fallback keeps `Comprar` (or
  `Sin stock`), because it renders only when there is no `wa.me` link to follow.
- Purchase CTA relabelled 2026-12-13: the anchor now reads `Comprar`, and a
  caption directly under it — `Te redirigimos a un chat de WhatsApp para
  coordinar la compra.` — tells the visitor where the click leads before they
  commit to it. The caption runs at 13 px in `--ink-muted`, which measures 7.16:1
  on the shipped `#00272b` body and 8.84:1 on the deep `#040f00` body (WCAG AA
  asks 4.5:1 at that size), and it is wired to the anchor through
  `aria-describedby="buy-note"`. Measured 2026-12-13 over CDP at 390×844 and
  1360×940 in both palettes: two centred lines of 38 px on mobile and one line of
  19 px on desktop, always the same 346 px / 553 px width as the button it sits
  under, `scrollWidth - clientWidth = 0` for the label and no horizontal page
  overflow. The sold-out fallback is unchanged: disabled `Sin stock`, no caption,
  because there is no redirect to announce.
- Scheduled purge verified the same day: `RefreshTokenCleanupTask` runs
  `@Scheduled(cron = "${jwt.cleanup-cron}")` (currently `0 * * * * *`, once a
  minute, for testing) and issues one bulk `DELETE FROM RefreshToken WHERE
  expiryDate < :now` through `RefreshTokenRepository.deleteExpired`. A token that
  expired at +60 s and was **never presented** answered `refresh token no se
  encuentra en la base de datos` after two cron ticks instead of `El token ha
  expirado`, so the row was physically deleted by the task rather than lazily by
  `verifyExpiration`. This matters once rotation lands: an active admin then creates
  one row per refresh.

## Configuration

| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_API_URL` | `http://localhost:8080` | Backend base URL for `/api/user/**`, `/api/auth/**` and `/api/admin/**` |
| `VITE_WHATSAPP_NUMBER` | _(empty)_ | Seller phone in digits for `wa.me`; the CTA stays disabled with a dev hint until set |

## Pending / Next Phase

- Backend, owned by the API author: the refresh-token window is back to 7 days. The
  owner used a 60-second window to test expiry and reverted it once that testing
  finished, so the probe was run again after the revert. Measured 2026-12-11 against
  the running backend, twice: login as `admin1` answered `200` with a 30-minute
  access token, and `POST /api/auth/refreshToken` still answered `200` after 65 s of
  wall clock, returning the same `refreshToken`, so the token is neither rotated nor
  single-use. A 65 s probe proves the window is far from 60 s but cannot prove the
  exact length, which needs a week of waiting or a look at the persisted
  `RefreshToken.expiryDate`. The purge cron also needs a
  production value (`0 * * * * *` is once a minute; hourly or daily is enough), and
  `${jwt.cleanup-cron}` has no default, so a deployment missing the property fails to
  start — `${JWT_CLEANUP_CRON:0 0 * * * *}` makes it overridable and safe. Optional
  product decisions, in order of payoff: an index on `RefreshToken.expiryDate` once
  the table grows, rotate the refresh token on every use, and make the window slide
  instead of expiring 7 days after login.
- `VITE_WHATSAPP_NUMBER` in the real deployment: `.env.local` already carries
  `593994594313` (E.164 for the seller's `0994594313`, which `wa.me` rejects because
  of the trunk zero) and the owner confirmed the handoff works from the detail page.
  A deployment repeats the variable at build time, since Vite inlines it into the
  bundle; it is git-ignored here on purpose.
- Replace the placeholder `https://ejemplo.com/**` image URLs on products 1, 4 and
  5 with real uploads from the panel; until then they show the empty tile.
  **Resolved 2026-12-11**: all five products return 4 real images and no
  `ejemplo.com` URL, so the empty tile is no longer reachable from the API.
- Two client-side weaknesses the earlier empty-`200` pass exposed are still open
  and are separate, smaller items: the API client accepts a `200` with no payload
  as success, and the app has no error boundary, so a render crash blanks the page
  with no explanation. Neither is reachable through the API today, since the
  backend now answers proper statuses.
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
