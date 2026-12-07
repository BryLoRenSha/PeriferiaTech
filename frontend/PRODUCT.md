# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React + TypeScript + Vite (pre-implementation; no scaffold written yet).

## Users

Youth and adults looking to buy computer peripherals (keyboards, mice, earbuds/headphones, and headsets) who want to browse options clearly, verify prices in USD, and message the store directly on WhatsApp to complete a purchase.

## Product Purpose

PeriferiaTech is a real retail store frontend acting as a public peripheral showcase. It lets shoppers browse active products, inspect product details and photos, and start a direct WhatsApp conversation with the seller to close the purchase—without login, shopping carts, or online payment gateways.

## Positioning

Frictionless, WhatsApp-assisted peripheral shopping: buyers go straight from browsing curated peripherals and USD pricing to personal seller assistance on WhatsApp, avoiding account creation and checkout overhead.

## Operating Context

- Frontend lives strictly inside `frontend/` on the `frontend` branch.
- Consumes the Spring Boot REST backend documented in `API.md` (base URL via `VITE_API_URL`, defaulting to `http://localhost:8080`).
- Phase 1 uses only public endpoints: `GET /api/user/products` (optional `?name=` query) and `GET /api/user/products/{id}`.
- Purchase closure happens externally via `wa.me` links directed to the seller's WhatsApp.

## Capabilities and Constraints

- **Pricing**: Backend returns `price` in US Dollars (`USD`, 2 decimals); UI displays prices in USD.
- **Categories**: Fixed backend enum (`TECLADOS | RATONES | AUDIFONOS | HEADSETS`) with no categories endpoint; filtering runs client-side.
- **Catalog loading**: `GET /api/user/products` returns all active products with no pagination; name search uses `?name=` (case-insensitive substring match).
- **Product detail**: `GET /api/user/products/{id}` returns only active products and responds `404` for missing or inactive items.
- **Out of scope (Phase 1)**: Authentication/login (`/api/auth/**`), admin CRUD and image upload (`/api/admin/**`), shopping cart, and payment gateways.
- **Out-of-stock behavior**: When `quantity === 0`, the product must appear in black and white (grayscale).
- **WhatsApp destination**: Configured strictly via environment variable `VITE_WHATSAPP_NUMBER` in international E.164 digits without `+` or local trunk `0` (for `https://wa.me/<VITE_WHATSAPP_NUMBER>` links; never hardcode or commit the real number in repository files).
- **UI language**: Spanish (aligned with product descriptions in `API.md` and labels in `ref/`).
- **Open product facts**: Client routing convention, exact `Contacto` header behavior, WhatsApp message template, and CTA behavior on `quantity === 0` products remain open.

## Brand Commitments

- **Name**: PeriferiaTech.
- **Tone**: Modern and technological.
- **User-provided binding assets & constraints**:
  - Logo mark: `ref/logo.webp`.
  - Reference mockups: `ref/catalogo.webp` and `ref/detalle.jpg` (excluding the `Carrito` link shown in the mockups).
  - Initial palette: Chartreuse (`#E0FF4F`) and Gun Metal (`#00272B`).

## Evidence on Hand

- `API.md` — Backend product API contract, DTOs, CORS settings, and error behavior (`API.md` §10 example uses `COP`, superseded by confirmed `USD` backend pricing).
- `ref/logo.webp`, `ref/catalogo.webp`, `ref/detalle.jpg` — Brand mark and layout references.
- **Absences not to fabricate**: Real product catalog items come from the API; do not invent customer testimonials, reviews, shipping/warranty policies, or fake metrics.

## Product Principles

1. **Direct path to WhatsApp**: Every product journey leads cleanly to inspecting specs/photos and starting a purchase chat with the seller.
2. **Contract-faithful simplicity**: Respect the backend's actual capabilities (active-only public endpoints, fixed categories, USD pricing, `404` on inactive items) without inventing backend state.
3. **Modern technical clarity**: Present product imagery, category, USD price, and availability cleanly in a modern tech voice with zero checkout clutter.
4. **Strict scope discipline**: Keep authentication, admin workflows, cart state, and payments completely out of Phase 1.
