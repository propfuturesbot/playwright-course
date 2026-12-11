---
version: 1
slug: "src-router-tsx"
primary_target: "src/router.tsx"
related_targets: []
---

# Orderly storefront and back office

Scope: the whole Orderly web app (app/web). Modes: landing page and sign-in are Persuade; shop, cart, checkout are
Operate (commerce); back office and Playground are Operate. Audience and constraints live in app/web/PRODUCT.md.
Hard constraint: no existing route, accessible name, label, lesson-visible text or test id changes; new UI is additive.

## Direction contract

THESIS: A workspace-gear store that feels like a real, confident product: AlgoViz's split-screen sign-in and dark,
type-led landing, translated to commerce. It refuses the template shop (banner carousel, coupon strip, grid of
identical product tiles under a stock hero).

OWN-WORLD: AlgoViz's system, pinned by the owner: light and dark themes; light ground #ffffff / subtle #f7f7fa,
dark ground #09090b / surface #141418; one blue accent (#2a4fd8 light, #3d66f2 dark); a deep teal showcase field
(#0d5048) for the sign-in panel with pastel cards (peach #fde3cc, lilac, mint #d9f5ea) on it; heavy, tightly tracked
display sans (Outfit, self-hosted) over Inter body (self-hosted), lucide-style 1.75px stroke icons, 12 to 28px radii,
soft offset shadows, cards with a thin coloured top edge per category.

STORY: A visitor understands in one viewport that Orderly sells desks, chairs, electronics and software for small
teams, sees real products with prices, and can shop, add to cart and check out; staff sign in to the back office.

FIRST VIEWPORT: Landing at 1280x800: top bar (logo left; Shop, Categories, Back office links; theme switch; Sign in
and a Cart pill with the live item count right; the Cart pill replaces the top-bar "Shop now" by commerce convention,
and its count is lesson-visible). Left half: two-line display headline, white then accent second line, one
sentence, primary "Shop now" plus secondary "Browse categories". Right half: a live product stage, a featured
product card on a soft grid with price, rating and an Add to cart action that works. Below the fold edge: a row of
category tiles. Sign-in: AlgoViz split, teal showcase left with three-line headline and two pastel category cards,
form column right, max 440px, demo credentials table kept.

FORM: pinned whole by the owner, no roll. seed: none (pinned) "Checkout the alogoviz site use similar login,
landingpages, make it look reall good" and "make the UI look like a proper ecommenrce website".

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md,
and every shipping raster carrying its provenance
