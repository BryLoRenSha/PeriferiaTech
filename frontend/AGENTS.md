# AGENTS.md — PeriferiaTech Frontend

Instructions for any AI agent working in this repository.

## Workspace & Scope Boundaries

- **Directory & Branch**: Work exclusively inside the `frontend/` directory on the `frontend` git branch. Never read, edit, or modify files outside `frontend/`.
- **No Code Before Approval**: Do not scaffold, design UI, or write application code until the user explicitly asks to start implementation.
- **Contract Integrity**: Keep `API.md` unmodified as the single, phase-agnostic backend API contract.
- **Keep Docs Updated**: Update `docs/PROJECT_STATUS.md` when milestones change and log technical choices in `docs/DECISIONS.md`.

## Current Scope (Phase 1 — Public Catalog Only)

Build a public product showcase that lets visitors browse active products, inspect a product's details, and start a purchase conversation via WhatsApp.

| Area | Status | Notes |
| --- | --- | --- |
| Public catalog list (`GET /api/user/products`) | In scope | Supports optional `?name=` query filter |
| Public product detail (`GET /api/user/products/{id}`) | In scope | Handle `404` for missing or inactive products |
| WhatsApp CTA redirect (`wa.me`) | In scope | Redirects buyer to seller's WhatsApp to close the sale |
| Login / Authentication (`/api/auth/**`) | Out of scope | Do not implement login, tokens, or auth state |
| Admin CRUD & image upload (`/api/admin/**`) | Out of scope | Deferred to a later phase |
| Shopping cart & payment gateways | Out of scope | Sales close externally via WhatsApp |

## API Contract (`API.md`)

Read only the public catalog sections of `API.md`:

- **Read**: §1 (Conventions & CORS), §3 (Error contract), §4 (public rows only), §5 (Public catalog), §8 (`ProductCategory`, `ProductResponseDTO`), §9 (quirks #3 and #4), and §10 (public TypeScript types and `productsApi`).
- **Ignore in Phase 1**: §2 (Authentication), §6 (Admin products), and §7 (Image upload).

### Key API Facts

- **Base URL**: Configurable via `VITE_API_URL`, defaulting to `http://localhost:8080`.
- **No pagination**: `GET /api/user/products` returns the full array of active products (`active = true`).
- **No categories endpoint**: Filter categories client-side using the fixed `ProductCategory` enum: `TECLADOS | RATONES | AUDIFONOS | HEADSETS`.
- **Name search**: `GET /api/user/products?name=<query>` performs a case-insensitive substring match (debounce search input on the client).
- **Pricing**: Numeric values represent US Dollars (`USD`) with 2 decimals (note: `API.md` §10 still shows a legacy `COP` example snippet; format prices in `USD`).
- **Detail `404`**: `GET /api/user/products/{id}` returns `404` if the product does not exist or has `active = false` (Spring default error body, not `ErrorResponseDTO`).

## Mandatory Web Guidance Workflow

Before writing any HTML, CSS, or client-side JavaScript/TypeScript UI logic:

1. Read `.agents/skills/modern-web-guidance/SKILL.md`.
2. Run focused `search` and `retrieve` queries using `npx -y modern-web-guidance@latest` (or `pnpx`).
3. Assume **Baseline Widely available** features are safe without fallbacks; apply the retrieved guide's fallbacks for newer features unless a stricter browser policy is added here.

## Documentation References

- `API.md` — Backend REST contract and DTO definitions.
- `docs/PROJECT_STATUS.md` — Current project state, pending deliverables, and blockers.
- `docs/DECISIONS.md` — Architectural and technical decision log.
