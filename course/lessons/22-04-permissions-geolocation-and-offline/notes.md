# 22.4 Permissions, geolocation and offline

- **Type:** demo
- **Code:** `location-and-network.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

`geolocation` with `permissions: ['geolocation']` in `test.use` puts the browser in Berlin; a page script reading
`navigator.geolocation` gets those coordinates, and `context.setGeolocation()` moves it to Lisbon mid-test. Then
`context.grantPermissions(['notifications'], { origin })` turns the page's "denied" into "granted", and
`context.clearPermissions()` takes all grants back (geolocation reads "prompt"). Last, `context.setOffline(true)`:
clicking Customers makes Orderly show its alert "Customers failed to load"; back online, "Try again" loads the
60 customers.

Partial: Orderly has no "nearest warehouse" page, no notification prompt and no offline banner yet (`app/SPEC.md`,
later slices). The location and permission tests read the browser's own answers on an Orderly page; the offline
test uses Orderly's real load-error alert instead of a banner.

## Commands on camera

```sh
npx playwright test location-and-network.spec.ts
npx playwright test location-and-network.spec.ts --ui
```

Real result on 2026-12-12 (verify-lesson, chromium, headless): `3 passed (1.0s)`. VERIFY PASS.

## Deliberate failure

None.

## VERIFY

- Resolved: `geolocation` + `permissions: ['geolocation']`, `context.setGeolocation()` (all pages of the context),
  `permissions: ['notifications']`, `context.grantPermissions([...], { origin })`, `browserContext.clearPermissions()`,
  `offline` / `context.setOffline` (research/01-playwright-docs.md, Emulation and use options).
- Resolved by a real run: headless Chromium answers `denied` for `notifications` before any grant (first attempt
  expected `prompt` and failed with `Received: "denied"`).
- Resolved: Orderly's load error is `role="alert"` with "Customers failed to load: <message>" and a "Try again"
  button (`app/web/src/components/Controls.tsx`, `pages/Customers.tsx`).
- Open: whether a headed or UI mode run also answers `denied` for notifications. Check before filming in UI mode.
- Open: the planned nearest-warehouse page and offline banner. When built, assert their UI instead of
  `navigator.geolocation` read by `page.evaluate`.
- Resolved (2026-12-13): Orderly's dashboard can show its own "Dashboard numbers failed to load" alert while
  offline, so the test filters the alert by its text and clicks that alert's "Try again" (15 runs passed).
