# Surface Brief — PeriferiaTech Public Catalog & Detail

- **Mode**: Persuade (retail peripheral showcase leading to direct WhatsApp purchase inquiry; Operate-grade filter/search clarity)
- **Approved Comp**: `.impeccable/mocks/comp-1.jpg` (Option 1 — 4-column showcase grid faithful to `ref/catalogo.webp`, with `Ver detalle`, chartreuse hover glow, and grayscale `Agotado` state; paired with `ref/detalle.jpg` for product detail)
- **Translation Note (Semantic vs Raster)**: Header, brand typography, category dropdown, search input, card containers, badges, USD prices, and action buttons are built in semantic HTML/CSS/React; only the brand logo mark (`ref/logo.webp`) and API product images (`images[]`) are graphical assets.
- **Scope**: Public catalog grid (`GET /api/user/products`) and product detail (`GET /api/user/products/{id}`) inside `frontend/` (`React + TypeScript + Vite`)

## Direction contract

- **THESIS**: A dark, precision-lit hardware showcase where peripherals sit directly on deep Gun Metal surfaces and convert through an immediate path from visual inspection to WhatsApp (`wa.me`), refusing generic white-card e-commerce templates, login walls, and shopping-cart chrome.
- **OWN-WORLD**: Deep Gun Metal (`#00272B`) ground with subtle micro-grid texture, Chartreuse (`#E0FF4F`) category pills, USD pricing, and soft chartreuse hover glow on active cards; out-of-stock (`quantity === 0`) items shift to grayscale with an `Agotado` state and disabled detail CTA.
- **STORY**: Visitors browse active keyboards, mice, earbuds, and headsets by category or name, spot USD prices and stock immediately, inspect 4–6 real photos on detail, and tap `Comprar` to message the seller on WhatsApp.
- **FIRST VIEWPORT**: Top navigation bar with `ref/logo.webp` mark + `PeriferiaTech`, `Categorías` selector, and name search input (no `Carrito` or `Contacto` links), above `Catálogo de Periféricos` and a 4-column product grid.
- **FORM**: Pinned direction (`seed: none (pinned)` — user quoted: `"basate en la imagenes que estan en la carpeta ref (catalogo, detalle y logo)"`, `"Chartreuse (#E0FF4F) y Gun Metal (#00272B)"`, `"elimina el boton de contacto, que solo aparezca en el detalle del producto"`).
- **FINISH**: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
