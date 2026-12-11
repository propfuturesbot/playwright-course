# 8.8 Scrolling and virtualized lists

- **Type:** demo
- **Code:** `scrolling.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

On `/playground/waiting`: an action (`hover()`) scrolls "Row 1" into view by itself (`not.toBeInViewport()` before,
`toBeInViewport()` after). The infinite feed loads 20 more items when its bottom is reached:
`scrollIntoViewIfNeeded()` on "Scroll for more", then `page.mouse.wheel()` over the feed. In the virtualized list,
"Row 9000" does not exist until the box is scrolled with `locator.evaluate()`; a web-first assertion then waits for it.

## Commands on camera

```sh
npx playwright test scrolling.spec.ts
npx playwright test scrolling.spec.ts --ui
```

Real result on 2026-12-10: `3 passed`.

## Deliberate failure

None.

## VERIFY

- Resolved: "scrolling: automatic before actions; manual `locator.scrollIntoViewIfNeeded()`,
  `page.mouse.wheel(0, 10)`, `locator.evaluate(e => e.scrollTop += 100)`" (Actions guide). `toBeInViewport` is an
  auto-retrying assertion ("intersects viewport, according to the intersection observer API").
- Resolved: page facts from the running app and `app/web/src/pages/playground/Waiting.tsx`: feed group "Activity
  feed" starts at "Showing 20 of 200 items" and adds 20 per batch after 400 ms; group "Inventory rows" holds a
  10,000-row virtual list, rows 32 px high, only rows near the visible window in the DOM.
- Open (outline VERIFY): the 1.62 action option `scroll: 'auto' | 'none'` is on the Locator API page (`click`,
  `dragTo`; default `"auto"`). It is not used in the spec; read its entry again before mentioning it on camera.
