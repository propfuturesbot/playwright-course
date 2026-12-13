# 21.4 `route.continue`, `route.abort` and `route.fallback`

- **Type:** demo
- **Code:** `continue-abort-fallback.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Not every route needs a fake answer. The first test blocks every image on the store's `/shop` page with
`route.abort()` chosen by `route.request().resourceType() === 'image'` and lets everything else through with
`route.continue()`; the products still render, and the aborted `.webp` requests show up as `requestfailed`. The
second test adds Orderly's `x-orderly-delay: 2000` header to one API call with `route.continue({ headers })`, so the
dashboard's "Loading rates..." text is visible before the rates arrive. The third test has two handlers on
`**/api/**`: the one registered last runs first, aborts only the weather call and passes every other request on
with `route.fallback()` to the earlier handler, which slows it down.

## Commands on camera

```sh
npx playwright test continue-abort-fallback.spec.ts
npx playwright test continue-abort-fallback.spec.ts --trace on
```

Real result on 2026-12-12 (`python3 course/tools/verify-lesson.py`, chromium): `3 passed (4.0s)`, VERIFY PASS.
The trace was not opened here. TODO(recording): the trace's Network tab with aborted and modified requests, and
Chrome DevTools Network showing the `x-orderly-delay` request header.

## Deliberate failure

None.

## VERIFY

- Resolved (outline VERIFY): https://playwright.dev/docs/api/class-route read on 2026-12-12. `route.fallback()`:
  "Continues route's request with optional overrides. The method is similar to route.continue() with the
  difference that other matching handlers will be invoked before sending the request." Handler order: "When
  several routes match the given pattern, they run in the order opposite to their registration. That way the last
  registered route can always override all the previous ones." Options of both `continue` and `fallback`:
  `headers`, `method`, `postData`, `url`.
- Resolved: https://playwright.dev/docs/network via research/01-playwright-docs.md: `route.abort()` by
  `route.request().resourceType() === 'image'`, `route.continue({ headers })`.
- Resolved: from the running app and app/README.md: `x-orderly-delay: <ms>` delays any `/api` response (max
  10000); the dashboard shows "Loading rates..." while the rates load and "Weather is unavailable." when the
  weather call fails; store product images are `.webp` files.
- Open: Orderly has no analytics beacon (the outline's example). Block images only, or add a beacon to the app.
