---
name: PeriferiaTech Catalog
description: Dark, precision-lit peripheral showcase that converts through WhatsApp.
colors:
  chartreuse: "#E0FF4F"
  chartreuse-bright: "#F0FF9C"
  chartreuse-deep: "#C6E02F"
  gunmetal-950: "#00181B"
  gunmetal-900: "#00272B"
  gunmetal-850: "#003035"
  gunmetal-800: "#00343A"
  gunmetal-700: "#00454E"
  ink: "#EEF5F2"
  ink-muted: "#9DB3AE"
  ink-faint: "#7C938E"
typography:
  display:
    fontFamily: "Archivo Variable, Archivo, system-ui, sans-serif"
    fontSize: "clamp(34px, 4.4vw, 54px)"
    fontWeight: 800
    lineHeight: 1.02
    letterSpacing: "-0.028em"
  detail-title:
    fontFamily: "Archivo Variable, Archivo, system-ui, sans-serif"
    fontSize: "clamp(28px, 3vw, 42px)"
    fontWeight: 800
    lineHeight: 1.04
    letterSpacing: "-0.022em"
  title:
    fontFamily: "Archivo Variable, Archivo, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 700
    lineHeight: 1.22
    letterSpacing: "-0.012em"
  body:
    fontFamily: "Archivo Variable, Archivo, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0em"
  small:
    fontFamily: "Archivo Variable, Archivo, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0em"
  label:
    fontFamily: "Archivo Variable, Archivo, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0.06em"
rounded:
  card: "16px"
  panel: "18px"
  thumb: "14px"
  pill: "999px"
  control: "6px"
spacing:
  gutter: "clamp(20px, 5.6vw, 80px)"
  section: "clamp(24px, 2.6vw, 38px)"
  grid-gap: "clamp(18px, 2.4vw, 34px)"
  card-padding: "clamp(16px, 1.6vw, 22px)"
  stack: "14px"
components:
  button-primary:
    backgroundColor: "{colors.chartreuse}"
    textColor: "{colors.gunmetal-900}"
    rounded: "{rounded.pill}"
    padding: "12px 26px"
  button-buy:
    backgroundColor: "{colors.chartreuse}"
    textColor: "{colors.gunmetal-900}"
    rounded: "{rounded.pill}"
    padding: "14px 28px"
    height: "58px"
  badge-category:
    backgroundColor: "{colors.chartreuse}"
    textColor: "{colors.gunmetal-900}"
    rounded: "{rounded.pill}"
    padding: "9px 15px"
    typography: "{typography.label}"
  badge-stock:
    backgroundColor: "rgba(238, 245, 242, 0.16)"
    textColor: "#D9E3E0"
    rounded: "{rounded.pill}"
    padding: "9px 15px"
  card:
    backgroundColor: "{colors.gunmetal-850}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "{spacing.card-padding}"
  input-search:
    backgroundColor: "rgba(0, 24, 27, 0.42)"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "12px 48px 12px 20px"
    height: "50px"
  select-category:
    backgroundColor: "rgba(0, 24, 27, 0.42)"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "12px 46px 12px 22px"
    height: "50px"
---

# Design System: PeriferiaTech Catalog

## Overview

**Creative North Star: "Precision Lit Bench"**

Peripherals are staged on a deep gun-metal bench, lit from above, with one
high-voltage chartreuse signal that marks everything actionable. Nothing is
decorated for its own sake: the product photo carries the card, the price and
the category carry the decision, and a single pill carries the next step.

The system is deliberately dark, quiet, and hard-edged. Surfaces are near-flat
and layered by tonal value rather than heavy shadow; motion is limited to a
soft chartreuse bloom that answers the pointer. Out-of-stock products lose
their color entirely so the eye never mistakes them for a purchase option.

**Key Characteristics:**
- One accent only (chartreuse), used for category, price, and primary action.
- Tonal layering over shadow: depth comes from 4 gun-metal steps.
- Photos float on the card surface, no white product tiles.
- Grayscale is the sold-out language, on the card and on the detail gallery.

## Colors

A two-family palette: a deep teal-metal ramp for ground and one acid chartreuse
for signal, with a cool ink ramp for text.

### Primary
- **Signal Chartreuse** (#E0FF4F): category pills, prices, primary buttons,
  focus rings, hover bloom. Never used for long text or large fills.

### Neutral
- **Bench Black** (#00181B): control wells, thumbnail wells, the darkest layer.
- **Gun Metal** (#00272B): page ground, header panel base.
- **Bench Panel** (#003035 – #00343A): card and panel gradients.
- **Bench Edge** (#00454E): hover borders in the tonal (non-accent) family.
- **Cool Ink** (#EEF5F2): titles, prices on dark, primary text.
- **Muted Ink** (#9DB3AE): descriptions, stock, secondary labels.
- **Faint Ink** (#7C938E): placeholders, disabled action labels.

### Named Rules
**The One Signal Rule.** Chartreuse marks action and price. It never becomes a
background for body copy, never fills a whole card, and disappears completely
from a sold-out product's price and button.

**The Grayscale Handoff Rule.** A product with `quantity === 0` renders its
image in grayscale and drops chartreuse from price, CTA, and detail action.

## Typography

**Display Font:** Archivo Variable (with Archivo, system-ui fallbacks)
**Body Font:** Archivo Variable (self-hosted via `@fontsource-variable/archivo`)

**Character:** A single industrial grotesque, tight and confident at display
weights, plain and legible at text sizes. No second family: contrast comes from
weight and scale, not from a serif companion.

### Hierarchy
- **Display** (800, `clamp(34px, 4.4vw, 54px)`, 1.02): page title only.
- **Headline** (800, `clamp(28px, 3vw, 42px)`, 1.04): product detail title.
- **Title** (700, 20px, 1.22): card product names.
- **Body** (400, 16px, 1.5): descriptions, capped near 46ch in panels.
- **Label** (700, 13px, 0.06em, uppercase): category pills only.

## Layout

A 1440px maximum canvas with a fluid gutter (`clamp(20px, 5.6vw, 80px)`). The
catalog is an intrinsic grid, `repeat(auto-fill, minmax(min(100%, 250px), 1fr))`
with a `clamp(18px, 2.4vw, 34px)` gap: 4 columns at 1376px, 3 at ~1024px, 1
below ~760px. Cards stretch to equal height and pin price/CTA to the bottom.

The detail page is a three-track grid: 104px thumbnail rail, flexible image
(0.86fr), flexible panel (1fr). A single-image product collapses to two tracks;
at ≤1024px the panel spans full width; at ≤760px everything stacks and the
thumbnail rail becomes a horizontal strip above the panel.

The header is a single flex row (brand, category select, search) that is sticky
on desktop and static on mobile, where it wraps to three rows.

## Elevation & Depth

Tonal, not shadow-first. Cards sit on a vertical gradient (`#003238 → #00242A`)
inside a 1px chartreuse-tinted hairline. Depth is reinforced by one soft ambient
drip shadow, and accent bloom appears only as a state response.

### Shadow Vocabulary
- **Card rest** (`0 22px 46px rgba(0, 0, 0, 0.38)`): grounding under each card.
- **Card hover** (`0 0 0 1px rgba(224,255,79,.34), 0 0 30px rgba(224,255,79,.28)`):
  the chartreuse bloom that answers the pointer.
- **Media drop** (`drop-shadow(0 18px 22px rgba(0, 0, 0, 0.42))`): lifts the
  product photo off the card.
- **Gallery bloom** (`0 0 40px rgba(224,255,79,.16)`): main detail image frame.

### Named Rules
**The Bloom On Contact Rule.** Accent glow is a reply, never a default: cards
are calm at rest and bloom only on hover or keyboard focus.

## Shapes

Rounded rectangles with a pill vocabulary. Cards use 16px, panels 18px,
thumbnails 14px, and every action, badge, and field is a full pill (999px).
Borders are 1px and always tinted: chartreuse at 16% at rest, 55% on hover, ink
at 12% for neutral controls. No clipping, no cut corners, no diagonal geometry.

## Components

Confident, hardware-catalog components: pill controls on dark wells, one accent,
generous internal padding.

### Buttons
- **Shape:** full pill (999px).
- **Primary:** Signal Chartreuse on Gun Metal text, `12px 26px` (`.button`) and
  full-width `14px 28px` at 58px height for the detail purchase (`.buy-button`).
- **Hover:** chartreuse bloom plus a 1px lift; active returns to rest.
- **Disabled:** `rgba(238,245,242,.14)` fill with Faint Ink label, no bloom, no
  transform — used when a product is sold out or WhatsApp is unconfigured.

### Chips
- **Style:** 9px 15px pill, 13px uppercase label at 0.06em.
- **State:** category = chartreuse fill; `Agotado` = translucent ink fill with
  Sentence-case label, sitting inline to the right of the category pill.

### Cards / Containers
- **Corner Style:** 16px.
- **Background:** `linear-gradient(180deg, #003238 0%, #00242A 100%)`.
- **Shadow Strategy:** rest shadow + hover bloom, see Elevation.
- **Border:** 1px `rgba(224,255,79,.16)`, `rgba(224,255,79,.55)` on hover.
- **Internal Padding:** `clamp(16px, 1.6vw, 22px)`.
- The whole card is one link: the title anchors and a stretched `::after`
  overlay covers the card; the `Ver detalle` pill is decorative text.

### Inputs / Fields
- **Style:** pill well, `rgba(0,24,27,.42)` fill, 1px ink hairline, 50px high.
- **Selects:** `appearance: none` plus a chartreuse chevron (18px, 16px from the
  right edge) so a dropdown never reads as a text field.
- **Focus:** chartreuse 2px outline at 3px offset, shared by all interactive
  elements via `:focus-visible`.
- **Disabled / Error:** not used; failures surface as full state panels.

### Navigation
- **Style:** sticky bar with the mask-rendered logo mark (Chartreuse fill),
  `Periferia` in Cool Ink and `Tech` in Signal Chartreuse, the category select,
  and a search field with a chartreuse magnifier.
- **Mobile:** static (non-sticky), brand row, then category select, then a
  full-width search row.

### State Panels
- **Style:** dashed chartreuse hairline, 18px radius, centered title and body,
  one primary pill action (`Reintentar`) plus hidden-but-live result counts.

### Admin Shell
- **Top bar:** sticky, `--surface-panel` fill, 1px `--line` bottom hairline; mask
  logo at 48px, `Panel de administración` in muted 13px uppercase, session name,
  `Ver catálogo` link, and a ghost `Cerrar sesión` pill.
- **Body:** 220px sticky nav rail plus a fluid main column inside `--page-max`.
  The active nav item is a chartreuse pill with Gun Metal label.
- **Mobile (≤900px):** single column; the nav becomes a horizontal pill row.

### Admin Table
- **Container:** panel surface with `overflow:auto`, `container-type:
  inline-size`, 18px radius, 1px `--line` border.
- **Head:** sticky 12px uppercase labels on `--gunmetal-850`; rows are separated
  by `--line-soft` hairlines and hover at 4.5% chartreuse.
- **Product cell:** 56px thumbnail (12px radius) beside a 600-weight name.
- **Badges:** `Activo` = chartreuse pill, `Inactivo` = 14% ink pill, 12px
  uppercase at 0.04em.
- **Container query (<760px):** the table stacks into blocks, `thead` hides, and
  each cell prefixes its `data-label`.

### Admin Forms
- **Layout:** two-column grid; wide fields span both columns and collapse to one
  column at ≤900px.
- **Fields:** reuse the public pill well; `textarea` drops to a 14px radius.
- **Errors:** `aria-invalid` turns the border `#ffb4a8` and the message sits
  under the field in 13px — never color alone.
- **Images:** auto-fill grid of ≥96px tiles, round `×` remove button,
  `n de 6 imágenes` counter, and a ghost pill "Subir imágenes" label over a
  visually hidden file input.
- **Alerts:** inline banner for failures, chartreuse variant for success.

### Dialog
- Native `<dialog>` at `min(440px, 100vw - 32px)`, 18px radius, panel fill,
  `--shadow-card`; `::backdrop` is Gun Metal at 74% with `overscroll-behavior:
  contain` on both. Actions are right-aligned: Cancel (`autofocus`) then the
  danger pill.
- **Centering:** the global `* { margin: 0 }` reset overrides the UA's
  `margin: auto`, so `.dialog` restores `margin: auto` explicitly. Without it the
  modal pins to the top-left corner. `max-height: calc(100vh - 32px)` with
  `overflow: auto` keeps a tall dialog reachable on short viewports.

### Product Detail Gallery
- The main frame is a 1:1 chartreuse-bordered panel; hovering it scales the
  selected photo `2×` around the pointer (a magnifier, not a drift): the frame
  publishes `--zoom-x`/`--zoom-y` from `pointermove`, the image owns
  `transform-origin` and the `scale`. The scale is gated by `@media (hover:
  hover)` so touch devices keep the static image, and `overflow: hidden` keeps
  the magnified pixels inside the rounded frame.
- **Sizing rule:** the photo is `position: absolute; inset: 0; width/height:
  100%` with its own `padding: 6%`, so its box is the frame's box and
  `object-fit: contain` is what sizes the picture. Never restore `height: 100%`
  on a grid item: the percentage does not resolve against an auto row, the image
  falls back to its intrinsic ratio, and every portrait photo overflows the
  panel by hundreds of pixels (invisible while the frame clips nothing, sliced
  the moment it clips).

### Login Card
- Centered `min(440px, 100%)` panel on the dotted Gun Metal field: 56px logo,
  26px wordmark, stacked pill fields, full-width 52px submit, and a
  `Volver al catálogo` link.

## Do's and Don'ts

### Do:
- **Do** keep chartreuse to one signal per element: pill, price, or action.
- **Do** grayscale the image and mute price/CTA for `quantity === 0`, on both
  catalog and detail.
- **Do** let photos float on the card surface with a drop shadow instead of
  framing them in a light tile.
- **Do** reserve 200ms–240ms `cubic-bezier(.22,.61,.36,1)` transitions and
  honor `prefers-reduced-motion`.
- **Do** reuse the same pill well, badges, and state panels inside the admin
  surface so the panel reads as the same product.
- **Do** degrade a product image that fails to load to the surface's empty tile
  (`.card__media--empty`, `.admin-table__thumb--empty`); the browser's
  broken-image glyph is never an acceptable state.

### Don't:
- **Don't** introduce a second accent color, gradient text, or neon outlines.
- **Don't** add `Carrito`, checkout, or contact links to the header.
- **Don't** hardcode the seller phone number in source; it comes from
  `VITE_WHATSAPP_NUMBER`.
- **Don't** load a second font family.
- **Don't** paint destructive admin actions with a new red accent: `Eliminar`
  stays ink-on-gunmetal, and the danger sentence carries the meaning.
