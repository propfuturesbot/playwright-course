---
name: Orderly
description: A workspace-gear store and back office built to be tested, in a confident AlgoViz-derived light and dark system.
colors:
  royal-blue: "#2a4fd8"
  royal-blue-deep: "#2243c0"
  royal-blue-wash: "#e8edff"
  royal-blue-wash-ink: "#1d3aa8"
  night-blue: "#3d66f2"
  night-blue-text: "#8fa6ff"
  showcase-teal: "#0d5048"
  showcase-teal-ink: "#d7ece8"
  pastel-peach: "#f8c8a3"
  pastel-lilac: "#c9c9f6"
  pastel-mint: "#bfead9"
  pastel-sky: "#c4dcf7"
  edge-office: "#e8752e"
  edge-furniture: "#0d7a6d"
  edge-electronics: "#2a4fd8"
  edge-software: "#8b5cf6"
  paper: "#ffffff"
  paper-subtle: "#f7f7fa"
  paper-alt: "#f3f3f7"
  paper-sunk: "#ececf2"
  studio-grey: "#e9e9ec"
  ink: "#111118"
  ink-muted: "#464655"
  ink-subtle: "#5f5f6e"
  hairline: "#e4e4eb"
  hairline-strong: "#cdcdd8"
  control-edge: "#85859a"
  night-ground: "#09090b"
  night-surface: "#141418"
  night-surface-alt: "#1c1c22"
  night-hairline: "#27272f"
  night-ink: "#f6f6f8"
  danger: "#b91c1c"
  danger-wash: "#fbeaea"
  success: "#15803d"
  success-wash: "#e6f4ea"
  warning: "#b45309"
  warning-wash: "#fdf1e3"
typography:
  display:
    fontFamily: "Outfit Variable, Inter Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.5rem, 4.3vw, 4rem)"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Outfit Variable, Inter Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 800
    lineHeight: 1.2
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Outfit Variable, Inter Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 750
    lineHeight: 1.2
    letterSpacing: "-0.025em"
  subtitle:
    fontFamily: "Outfit Variable, Inter Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 650
    lineHeight: 1.2
    letterSpacing: "-0.015em"
  body:
    fontFamily: "Inter Variable, ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.55
    fontFeature: "'cv11', 'ss01'"
  body-store:
    fontFamily: "Inter Variable, ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.55
    fontFeature: "'cv11', 'ss01'"
  label:
    fontFamily: "Inter Variable, ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 600
    lineHeight: 1.5
  price:
    fontFamily: "Outfit Variable, Inter Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 700
    letterSpacing: "-0.01em"
    fontFeature: "'tnum'"
rounded:
  xs: "6px"
  sm: "8px"
  md: "10px"
  control-lg: "12px"
  lg: "16px"
  card: "20px"
  xl: "28px"
  pill: "999px"
spacing:
  "1": "4px"
  "2": "8px"
  "3": "12px"
  "4": "16px"
  "5": "24px"
  "6": "32px"
  "7": "48px"
  "8": "72px"
components:
  button-default:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "6px 14px"
    height: "36px"
  button-default-hover:
    backgroundColor: "{colors.paper-alt}"
  button-primary:
    backgroundColor: "{colors.royal-blue}"
    textColor: "{colors.paper}"
    rounded: "{rounded.md}"
    padding: "6px 14px"
    height: "36px"
  button-primary-hover:
    backgroundColor: "{colors.royal-blue-deep}"
  button-large:
    rounded: "{rounded.control-lg}"
    padding: "10px 22px"
    height: "48px"
  button-small:
    padding: "3px 10px"
    height: "30px"
  button-danger:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.danger}"
    rounded: "{rounded.md}"
  button-danger-hover:
    backgroundColor: "{colors.danger-wash}"
  cart-pill:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.pill}"
    padding: "6px 8px 6px 14px"
    height: "40px"
  input-text:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "7px 11px"
    height: "38px"
  input-file-button:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "5px 12px"
    height: "34px"
  input-color:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.md}"
    padding: "3px"
    width: "56px"
    height: "36px"
  avatar-empty:
    backgroundColor: "{colors.royal-blue-wash}"
    textColor: "{colors.royal-blue-wash-ink}"
    rounded: "{rounded.pill}"
    size: "96px"
  nav-link:
    textColor: "{colors.ink-muted}"
    rounded: "{rounded.pill}"
    padding: "8px 14px"
  nav-link-active:
    backgroundColor: "{colors.royal-blue-wash}"
    textColor: "{colors.royal-blue-wash-ink}"
  badge:
    backgroundColor: "{colors.paper-sunk}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "2px 9px"
    typography: "{typography.label}"
  badge-success:
    backgroundColor: "{colors.success-wash}"
    textColor: "{colors.success}"
  panel:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.lg}"
    padding: "24px"
  product-tile:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.lg}"
    padding: "16px"
  stage-card:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.card}"
    padding: "16px"
    width: "440px"
  category-tile:
    backgroundColor: "{colors.pastel-peach}"
    rounded: "{rounded.card}"
    padding: "20px 20px 0"
    height: "248px"
  showcase-panel:
    backgroundColor: "{colors.showcase-teal}"
    textColor: "{colors.paper}"
    rounded: "{rounded.xl}"
---

# Design System: Orderly

## Overview

**Creative North Star: "The Confident Showroom"**

Orderly is a small-team workspace store that has to pass for a real company on camera and hold still between recordings. The system is AlgoViz's, translated to commerce: a clean white (or near-black) ground, one royal blue accent, heavy and tightly tracked Outfit display type over quiet Inter text, and a single deep teal showcase field that carries pastel category cards. Products and their photography do the selling; chrome stays thin, hairline-bordered and calm.

Two densities share one token set. The storefront (landing, shop, product, cart, checkout, sign-in) runs at 16px body on a 1240px frame with generous 72px section rhythm, soft lifted cards and 20 to 28px corners. The back office and Playground run at 14px body on a 1180px frame, flatter, with 10 to 16px corners and 120ms transitions, because staff read tables, not hero moments. Both themes (light, dark, or system) come from the same custom properties; the dark theme is a true near-black ground (#09090b), not a dimmed grey.

The world refuses the template shop: no banner carousel, no coupon strip, no stock hero over a grid of identical tiles. Identity comes from type weight, the teal showcase, pastel tints, and the thin coloured top edge that names each product's category on product cards.

**Binding product constraint.** Every accessible name, label, route, lesson-visible text and test id (see `TESTIDS.md`) is a public contract for 133 course tests. A visual change must never rename, remove or restructure them; new UI is additive, and page titles keep the form "<Page> · Orderly".

**Key Characteristics:**
- One blue accent; category colours appear only as 3px top edges on product cards and as pastel tints on category art.
- Outfit 700 to 800 with negative tracking for headings, prices and stats; Inter for everything read.
- Hairline borders first, soft offset shadows second, never both heavy.
- Pills for navigation, cart, badges and tile actions; rounded rectangles for controls and cards.
- Light and dark themes are equals; every token has a night value.

## Colors

A white and near-black neutral world with one royal blue voice, a deep teal showcase, and four pastel category tints.

### Primary
- **Royal Blue** (`royal-blue`): primary buttons, the selected theme-switch segment, focus rings, links (`--primary-text`), checkbox and radio accent, the cart count, the hero's second display line. In dark theme it becomes **Night Blue** (`night-blue`) for fills and `night-blue-text` for links and focus, which keeps 4.5:1 on the black ground.
- **Royal Blue Deep** (`royal-blue-deep`): hover and pressed fill of primary buttons only.
- **Royal Blue Wash** (`royal-blue-wash`, with `royal-blue-wash-ink` text): active nav item, active shop category, selected table row, highlighted combobox option, info notices and the test-cards hint.

### Secondary
- **Showcase Teal** (`showcase-teal`): the sign-in and sign-up left panel and the landing page's closing band. Text on it is white, secondary text is `showcase-teal-ink`. The teal never appears as a button or link colour outside these fields.

### Tertiary
- **Pastel Peach, Lilac, Mint, Sky** (`pastel-*`): category tile backgrounds on the landing page (office, software, furniture, electronics) and the two showcase cards on the sign-in panel (peach, lilac). Text on pastels is fixed dark green-ink (#10201e) in both themes; photos sit on them with `mix-blend-mode: multiply`.
- **Category Edges** (`edge-office`, `edge-furniture`, `edge-electronics`, `edge-software`): the 3px top edge of product tiles and the featured stage card only, driven by `data-category`. Category tiles and the product-page photo carry no edge. Dark theme lightens each (#f6a265, #34b3a2, #6f8ef7, #a78bfa).

### Neutral
- **Paper** (`paper`) and **Paper Subtle** (`paper-subtle`): page ground of the storefront and the back office respectively, and every card surface.
- **Paper Alt** (`paper-alt`) and **Paper Sunk** (`paper-sunk`): hover fills, table header row, sub-panels, the off switch track, neutral badges.
- **Studio Grey** (`studio-grey`): the backdrop behind product photography and the landing stage (#dcdce0 in dark, so photos keep their light studio look). In the dark theme, product plates in tiles, the product page, the cart and the order summary step down to `brightness(0.9)` so they sit in the page instead of glaring.
- **Ink, Ink Muted, Ink Subtle** (`ink`, `ink-muted`, `ink-subtle`): primary text, secondary text and nav, placeholders and tertiary meta.
- **Hairline, Hairline Strong, Control Edge** (`hairline`, `hairline-strong`, `control-edge`): dividers and card borders, button and popup borders, and input edges (3:1 against the surface).
- **Night Ground, Night Surface, Night Surface Alt, Night Hairline, Night Ink**: the dark theme's equivalents.
- **State colours** (`danger`, `success`, `warning` and their `-wash` fills): badges, notices, stock dots and toasts; each has a darker `-text` variant in CSS for AA text on its wash.

### Named Rules
**The One Voice Rule.** Royal blue is the only interactive accent. Category hues are labels, not actions; they never fill a button or a link.

**The Edge, Not Fill Rule.** A product's category shows as a 3px coloured top edge on a white product card (shop tiles and the featured stage card). Full category tints are reserved for the four landing category tiles and the sign-in showcase cards, which never also carry an edge.

**The Both Themes Rule.** A colour without a dark-theme value is not a token. Hard-coded colours are allowed only on surfaces that stay fixed in both themes (pastels, teal, photo backdrops).

## Typography

**Display Font:** Outfit Variable (self-hosted via @fontsource-variable, falling back to Inter Variable, then system sans)
**Body Font:** Inter Variable (self-hosted, with ui-sans-serif, system-ui, Segoe UI, Roboto fallbacks), features `cv11` and `ss01`
**Mono Font:** the system mono stack (ui-monospace, SFMono-Regular, Menlo, Consolas) for code, kbd and demo credentials

**Character:** a heavy, geometric, tightly tracked display face that makes headlines and prices feel built, over a neutral, highly legible grotesque that disappears into forms and tables.

### Hierarchy
- **Display** (800, clamp(2.5rem, 4.3vw, 4rem), 1.0, -0.04em): the landing hero's two-line headline only; the second line takes the accent display blue. Sign-in headline and the closing band use the same voice at clamp(2.25rem, 3.6vw, 3.4rem) and clamp(2rem, 4vw, 3rem).
- **Headline** (800, 2.25rem, -0.03em): storefront page h1 and the sign-in form heading.
- **Title** (750, 1.75rem, -0.025em): landing section heads; also the back-office page h1 at 700, 1.75rem.
- **Subtitle** (650, 1.125rem): h2 in panels and cards; checkout step legends at 700 in Outfit.
- **Body** (400, 0.875rem, 1.55): the back office and Playground. **Body Store** (1rem) on the storefront and auth pages; hero and auth ledes go to 1.125rem at 1.6. Intro text caps at 72ch, ledes at 34 to 46ch.
- **Label** (600, 0.8125rem): badges, table header cells (650), stat labels (550), category counts. Sentence case; nothing in the system is uppercased.
- **Price** (Outfit 700, 1.125rem, tabular figures): every price; the stage card price at 1.75rem 800 and summary totals at 1.375rem 750. Stats use Outfit 700 at 2rem.

The scale is a fixed rem ramp: 0.8125, 0.875, 1, 1.125, 1.375, 1.75, 2.25rem.

### Named Rules
**The Heavy Display, Quiet Text Rule.** Outfit is for headings, prices, stats and category names; Inter is for anything a user reads in a sentence or a form. Never set body copy or labels in Outfit.

**The Tabular Money Rule.** Every price, quantity, total, stat and count uses tabular figures and right alignment in tables.

## Layout

A centred single-column frame with a 4px spacing rhythm (4, 8, 12, 16, 24, 32, 48, 72px). The storefront frame is 1240px with 24px side padding (16px under 640px) and a sticky, translucent 68px header; the back office frame is 1180px with a 64px header and 32px top padding. Landing sections sit 72px apart; grids gap 24px (16px for category tiles).

The landing hero is a 1fr / 1fr split at up to 620px tall: copy left, the studio stage right (540px minimum, 440px under 900px). Shop is a sticky category list beside a 3-column product grid; product pages, cart and checkout are two-column with a sticky order summary (top 92px). Sign-in and sign-up are the AlgoViz split: from 1024px up, the teal showcase panel left and a form column right, max 440px wide; below 1024px the panel hides and the form stands alone.

Responsive steps: under 1080px, 4-up grids and category rows go to 2-up; under 900px, every two-column layout stacks, the nav wraps to its own row, and sticky summaries go static; under 640px, product grids stay 2-up at 12px gaps, the cart table becomes stacked rows, and the stage card drops its photo backdrop and description and sits in flow. The back-office customers table keeps fixed columns (104, 92 and 132px for its short trailing columns) and lets Email take the remaining width; Company stays narrow and truncates with a tooltip, which is lesson behaviour.

## Elevation & Depth

A hybrid: surfaces are defined by 1px hairlines and tonal steps (paper, paper-alt, paper-sunk), and soft, low-opacity offset shadows add lift where something is meant to be picked up or floats. Shadows are neutral ink (rgb 17 17 24) in light and pure black at higher opacity in dark.

### Shadow Vocabulary
- **Rest** (`box-shadow: 0 1px 2px rgb(17 17 24 / 0.06), 0 1px 1px rgb(17 17 24 / 0.03)`): buttons, panels, stat cards, table wraps, task cards.
- **Card** (`box-shadow: 0 2px 4px rgb(17 17 24 / 0.04), 0 8px 24px -8px rgb(17 17 24 / 0.12)`): product tiles on hover, the order summary, the confirmation card.
- **Pop** (`box-shadow: 0 4px 8px rgb(17 17 24 / 0.06), 0 16px 40px -8px rgb(17 17 24 / 0.22)`): menus, combobox lists, dialogs, toasts, tooltips.
- **Stage** (`box-shadow: 0 6px 12px rgb(17 17 24 / 0.08), 0 28px 60px -12px rgb(17 17 24 / 0.35)`): the featured product card on the landing stage only.

### Named Rules
**The Lift On Intent Rule.** Product tiles rest flat with a hairline and gain the Card shadow plus a 2px rise only on hover. Elevation answers interaction; it is not decoration.

## Shapes

Soft rounded rectangles scaled to the object: 6px for menu options and tooltips, 8px for icon buttons, 10px for buttons, inputs and notices, 12px for large buttons, toasts and photo insets, 16px for panels, tables and product tiles, 20px for storefront cards (category tiles, stage card, summary, checkout steps, demo credentials), and 28px for the big fields (landing stage, teal panels, confirmation card). Pills (999px) carry navigation links, the cart, the theme switch, badges, tile Add to cart buttons and the workspace tag. Status badges and stock labels lead with a small round dot. Photos are clipped inside their container's radius and never carry a border. Category art on the landing tiles and the sign-in pastel cards fades out at its left and right edges (transparent to solid over the outer 12%) and multiplies into the tint.

## Components

### Buttons
Solid, quiet and tactile: a hairline-bordered white button with a rest shadow that presses 1px down.
- **Shape:** gently rounded (10px); large variant 12px; the sign-in submit 14px at 54px tall; tile and stage Add to cart are pills.
- **Default:** paper fill, ink text, hairline-strong border, 600 weight, 36px tall, 6px 14px padding.
- **Primary:** royal blue fill and border, white text; hover to royal blue deep.
- **Hover / Focus:** default hover moves the border to control-edge and the fill to paper-alt; every button shows a 2px focus-colour outline at 2px offset; disabled is 50% opacity.
- **Danger:** danger border and text on paper, danger-wash on hover. **Ghost:** transparent, no border, no shadow. **Small:** 30px, 0.8125rem. **On teal:** the closing band inverts primary to white with teal text (peach on hover) and uses a white-outline secondary.

### Chips and Badges
- **Style:** pill, 0.8125rem 600, wash background with its matching ink, a 6px currentColor dot before the label.
- **State:** neutral by default; success (active, paid, shipped), warning (lead, placed, normal priority), danger (cancelled, high), info (low priority).

### Cards / Containers
- **Corner Style:** 16px for panels and product tiles; 20px for storefront summary and checkout cards; 28px for the confirmation card.
- **Background:** paper (night surface in dark); sub-panels use paper-alt.
- **Shadow Strategy:** Rest on panels; Card on hover and on floating summaries (see Elevation & Depth).
- **Border:** 1px hairline always.
- **Internal Padding:** 24px for panels, summaries and checkout steps; 16px inside product tiles; 48px in the confirmation card.
- **Customer avatar:** a 96px circle; without a photo it shows initials at 1.6rem 700 in royal blue wash ink on royal blue wash, the pair that holds contrast in both themes (#c3d0ff on #18204a in dark).

### Inputs / Fields
- **Style:** 38px tall, 7px 11px padding, 1px control-edge border, 10px radius, paper fill; labels above at 600 weight with a 6px gap; hints in muted text.
- **Focus:** border turns royal blue with a 3px ring of royal blue at 24% opacity.
- **Error / Disabled:** `aria-invalid` fields take the danger border; an error summary box takes focus at the top of the form; read-only fields use the sunk fill.
- **File input:** the native control stays native; its selector button takes the default button face (34px, 5px 12px padding, 10px radius, hairline-strong border, rest shadow, paper-alt on hover) and the file name reads in muted text.
- **Colour input:** a 56 by 36px well with a 1px control-edge border and 10px radius, holding a 6px-radius swatch.
- **Switch:** a 40 by 22px pill track that fills royal blue when checked, with a 16px white thumb sliding 18px.

### Navigation
- **Storefront header:** sticky, 92% page colour with a 12px backdrop blur and a faint hairline; Outfit 800 wordmark with the blue check mark; pill links in muted 550 text, paper-alt on hover, ink 650 when active; a segmented pill theme switch; the cart as a dark ink pill with a royal blue count bubble.
- **Back-office header:** solid page ground with a hairline; pill links whose active state is royal blue wash with wash ink; a bordered pill workspace tag.
- **Mobile:** under 900px the nav wraps to a full-width row and the text Sign in link hides; under 640px the cart drops its label.

### Product Tile (signature)
A white card (16px radius, hairline) with a 3px category edge across its top, a square studio-grey photo well, name in Inter 650, category and rating on one line, then price and a pill Add to cart pinned to the bottom. Hover lifts 2px with the Card shadow and scales the photo 3% over 400ms.

### Landing Stage (signature)
A 28px-radius studio-grey field (540px minimum) with a 22px dot grid. The studio plate sits in the lower right at 56% of the stage height and fades into the grid along its top and left edges through an intersected gradient mask (transparent to solid by 32% from the top and 30% from the left). The floating 20px-radius featured product card (Stage shadow, furniture edge) owns the upper left, 24px in from the top and left, with a working Add to cart. It is the system's one authored motion moment: the light comes up (1400ms), the card settles in (900ms, 180ms delay) and the hero lines rise, all on the house ease-out `cubic-bezier(0.16, 1, 0.3, 1)` and only when reduced motion is not requested.

### Teal Showcase Panel (signature)
The sign-in and sign-up left field: 28px radius, teal ground, a three-line Outfit 800 headline in white, a cream search pill, and two pastel category cards (peach, lilac) at 20px radius with multiplied photos. Focus outlines on the teal switch to peach (#ffd8a8).

## Do's and Don'ts

### Do:
- **Do** keep every accessible name, label, route, visible lesson text and test id exactly as it is; style around them, and add new UI rather than replacing existing elements.
- **Do** use royal blue (#2a4fd8 light, #3d66f2 dark) as the only fill for primary actions, and give every new colour a dark-theme value.
- **Do** mark a product's category with the 3px top edge via `data-category` on product tiles and the featured card only, not with a coloured background, and never add the edge to category tiles or product-page media.
- **Do** set headings, prices and stats in Outfit 700 to 800 with negative tracking, and everything else in Inter.
- **Do** keep back-office transitions at or under 150ms (120ms is standard) and wrap any authored motion in `prefers-reduced-motion: no-preference`.
- **Do** keep text at WCAG 2.2 AA in both themes, using the `-text` variants of state colours on their washes.
- **Do** ship fonts and images from the repo; no network fonts or CDN assets.

### Don't:
- **Don't** introduce a second accent hue, gradient buttons, or category colours on buttons and links.
- **Don't** build the template shop: no banner carousel, no coupon strip, no stock hero over identical tiles.
- **Don't** add uppercase tracked labels, eyebrows or kickers above headings; the system uses sentence-case labels only.
- **Don't** stack a heavy shadow on a heavy border; hairline plus soft shadow is the ceiling.
- **Don't** use the teal field or pastel tints outside the auth showcase, the closing band and the landing category tiles.
- **Don't** add motion to the back office or Playground beyond state transitions; the Waiting practice page's timings are lesson content and must not change.
