# 16.5 Locale, time zone, geolocation, permissions and colour scheme

- **Type:** demo
- **Code:** `where-the-user-sits.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Emulating where and how the user sits, per group of tests with `test.use` (the same keys go into a project's
`use` in the config). A German user at night: `locale: 'de-DE'` and `timezoneId: 'Europe/Berlin'` change what the
browser reports (`navigator.language`, the `Intl` time zone), while the test code itself still runs in the
machine's zone (the runner's zone is the `TZ` environment variable). Orderly formats every date in en-US and UTC
on purpose, so its "As of Jan 15, 2026" text does not change. Geolocation: with `geolocation` plus
`permissions: ['geolocation']` the page gets the position; with `geolocation` alone the browser refuses
("User denied Geolocation"). Dark and calm: `colorScheme: 'dark'` turns the store dark when its theme switch is
on "System theme", and `reducedMotion: 'reduce'` is what the page's media query sees.

## Commands on camera

```sh
npx playwright test where-the-user-sits.spec.ts --project=chromium
```

Real result on 2026-12-12 (paths shortened):

```text
Running 4 tests using 4 workers

  ✓  1 [chromium] › where-the-user-sits.spec.ts:63:3 › a position without the permission › the page is refused (96ms)
  ✓  4 [chromium] › where-the-user-sits.spec.ts:54:3 › near a warehouse › the page gets the position (119ms)
  ✓  2 [chromium] › where-the-user-sits.spec.ts:74:3 › dark and calm › the store follows the system theme (131ms)
Node: America/New_York
  ✓  3 [chromium] › where-the-user-sits.spec.ts:21:3 › a German user › the browser speaks German (163ms)

  4 passed (966ms)
```

The `Node:` line is the recording machine's own zone and will differ. See VERIFY for `verify-lesson.py`.

`python3 course/tools/verify-lesson.py course/lessons/16-05-locale-time-zone-geolocation-permissions-and-colour-scheme` on 2026-12-12: `4 passed (957ms)`, then `VERIFY PASS`.

## Deliberate failure

None.

## VERIFY

- Resolved (research/01 Emulation, https://playwright.dev/docs/emulation; Test use options): `locale`,
  `timezoneId` ("affects the browser only — set runner timezone with the `TZ` env var"), `geolocation` +
  `permissions: ['geolocation']`, `colorScheme`, standalone `reducedMotion` (1.63). All are TestOptions in the
  1.66 API list.
- Resolved by real runs: Chromium answers a position request without the permission with error message
  "User denied Geolocation"; the store body is `rgb(247, 247, 250)` light and `rgb(9, 9, 11)` with a dark scheme;
  the "System theme" radio is checked by default.
- Open: the outline's real example needs Orderly features that are NOT built: an i18n page (German texts,
  locale-formatted "due in 3 days" labels) and a "nearest warehouse" geolocation page. Today Orderly formats in
  en-US / UTC by design (app/web/src/lib/format.ts), so this lesson proves each option in the browser on an
  Orderly page instead of on those pages. Re-shoot with the real pages when they exist.
- Open: the geolocation error text is Chromium's; Firefox and WebKit word it differently, so this spec is meant
  for the chromium project.
- Open: the outline's "both projects in UI mode" needs a project-level variant; this lesson uses `test.use` only.
