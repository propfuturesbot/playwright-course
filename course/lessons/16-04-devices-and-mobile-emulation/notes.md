# 16.4 Devices and mobile emulation

- **Type:** demo
- **Code:** `phones.config.ts`, `store-header.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

One spec, four projects: a desktop, `devices['Pixel 5']` ("Mobile Chrome"), `devices['iPhone 12']` ("Mobile
Safari", which runs on WebKit) and a "Small phone" that spreads Pixel 5 and then overrides `viewport` (the later
key wins, so the override must come after the spread). On a phone width the Orderly store header hides its
"Sign in" link (the store's CSS hides it below 900 px), and a touch-only action works: `tap()` on "Add to cart",
which needs `hasTouch` (set by both phone descriptors). Tests use the `isMobile` fixture with `test.skip` so each
group runs only where it makes sense. What emulation does not give you is narration: it is the same desktop
browser engine with a phone's viewport, user agent, scale and touch, not a real phone.

## Commands on camera

```sh
npx playwright test -c course/lessons/16-04-devices-and-mobile-emulation/phones.config.ts
npx playwright test -c course/lessons/16-04-devices-and-mobile-emulation/phones.config.ts --ui
```

Real result of the first command on 2026-12-12 (paths shortened):

```text
Running 12 tests using 4 workers

  -   4 [desktop] › store-header.spec.ts:8:3 › on a phone › the header drops the sign-in link
  -   5 [desktop] › store-header.spec.ts:18:3 › on a phone › add to cart with a tap
  ✓   6 [desktop] › store-header.spec.ts:35:3 › on a desktop › the header shows the sign-in link (115ms)
  ✓   3 [Mobile Chrome] › store-header.spec.ts:8:3 › on a phone › the header drops the sign-in link (119ms)
  ✓   1 [Small phone] › store-header.spec.ts:8:3 › on a phone › the header drops the sign-in link (120ms)
  ✓   8 [Small phone] › store-header.spec.ts:18:3 › on a phone › add to cart with a tap (193ms)
  ✓   7 [Mobile Chrome] › store-header.spec.ts:18:3 › on a phone › add to cart with a tap (195ms)
  -   9 [Mobile Chrome] › store-header.spec.ts:35:3 › on a desktop › the header shows the sign-in link
  -  10 [Small phone] › store-header.spec.ts:35:3 › on a desktop › the header shows the sign-in link
  ✓   2 [Mobile Safari] › store-header.spec.ts:8:3 › on a phone › the header drops the sign-in link (290ms)
  ✓  11 [Mobile Safari] › store-header.spec.ts:18:3 › on a phone › add to cart with a tap (247ms)
  -  12 [Mobile Safari] › store-header.spec.ts:35:3 › on a desktop › the header shows the sign-in link

  5 skipped
  7 passed (1.3s)
```

With the course config (chromium only) the phone group is skipped and the desktop test passes; see VERIFY for the
`verify-lesson.py` result. The UI mode run is TODO(recording).

`python3 course/tools/verify-lesson.py course/lessons/16-04-devices-and-mobile-emulation` on 2026-12-12: `2 skipped`, `1 passed (1.3s)` (chromium only: the phone group skips), then `VERIFY PASS`.

## Deliberate failure

None.

## VERIFY

- Resolved: `devices['Pixel 5']` and `devices['iPhone 12']` are in the Projects guide; `isMobile` "define after
  spreading devices" and the device registry are in research/01 Emulation (https://playwright.dev/docs/emulation).
  The 1.66 descriptors, read with `require('@playwright/test').devices`: Pixel 5 = viewport 393x727, scale 2.75,
  `isMobile`, `hasTouch`, `defaultBrowserType: 'chromium'`, `screen` 393x851; iPhone 12 = 390x664, scale 3,
  `defaultBrowserType: 'webkit'`, `screen` 390x844. Since 1.64 descriptors forward `screen` (research/01 release
  notes, "opt out with `screen: undefined`").
- Resolved: names from the running store: link "Sign in" (exact; "Staff sign-in" also exists), "Cart, 0 items" /
  "Cart, 1 item", region "Featured product" with button "Add to cart". The hiding rule is
  `@media (max-width: 900px) { .store-signin { display: none; } }` in app/web/src/store.css.
- Open: the outline's planned back-office responsive layout (sidebar becomes a hamburger menu, table becomes
  cards) is NOT built in Orderly; the back office has no narrow-screen layout. This lesson uses the storefront's
  real responsive header instead. When the back-office layout exists, add a customers-table test.
