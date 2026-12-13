# 24.2 Your first scan with `@axe-core/playwright`

- **Type:** demo
- **Code:** `axe-scan.spec.ts`, `axe.config.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Three scans with `new AxeBuilder({ page }).analyze()` from `@axe-core/playwright` 4.14.1 (a pinned devDependency;
it brings `axe-core` 4.14.1), each failing the test with `expect(results.violations).toEqual([])`, and each
waiting for the page's heading first because `analyze()` scans the page as it is at that moment:

- Orderly's dashboard (signed in): no violations, passes.
- Orderly's shop (`/shop`): fails on a real problem, rule `label-content-name-mismatch` ("Elements must have their
  visible text as part of their accessible name", impact serious, tags include `wcag21a`), target `.store-cart`:
  the cart link's `aria-label="Cart, 0 items"` does not contain its visible text.
- The sign-in page with `withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])`: passes. A full scan of the same
  page (no tags) reports `region` ("All page content should be contained by landmarks", target `.theme-switch`),
  a best-practice rule, not a WCAG rule; `withTags` leaves it out.

Orderly has no purpose-built "clean" and "broken" accessibility pages (app/SPEC.md, later slices); these are its
real pages and their real scan results.

The red test is the lesson's point, so the repository's main run skips this folder (`testIgnore` in
`playwright.config.ts`) and the lesson runs with its own `axe.config.ts`.

## Commands on camera

```sh
npx playwright test -c course/lessons/24-02-your-first-scan-with-axe-core-playwright/axe.config.ts
```

Real result on 2026-12-13 (fresh Orderly, seed 2026-01-15): `✓ the dashboard has no accessibility violations`,
`✘ the shop has no accessibility violations`, `✓ the sign-in page meets WCAG A and AA`; `1 failed`, `2 passed`.
The failure is a `toEqual` diff listing the violation: `"id": "label-content-name-mismatch"`, `"impact":
"serious"`, `"html": "<a class=\"store-cart\" aria-label=\"Cart, 0 items\" href=\"/cart\" ...>"`, `"target":
[".store-cart"]`, `"failureSummary": "Fix any of the following: Text inside the element is not included in the
accessible name"`.

## Deliberate failure

The shop test fails on a real issue of Orderly's storefront (nothing planted).

## VERIFY

- Resolved: `import AxeBuilder from '@axe-core/playwright'`, `analyze()`, `withTags` and waiting first are in
  research/01-playwright-docs.md, Accessibility testing.
- Resolved: `@axe-core/playwright` 4.14.1 is the version on npm on 2026-12-13, pinned with `--save-exact`.
