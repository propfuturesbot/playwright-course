# 38.6 Passes locally, fails in CI (2): viewport, fonts, time zone

- **Type:** demo
- **Code:** `machine.red.ts`, `machine.config.ts`, `pinned.config.ts`, `machine.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Failures that come from the machine looking different. `machine.config.ts` runs the same two "before" tests on a
`laptop` project (Desktop Chrome, 1280 x 720) and a `small-runner` project with an 800 x 600 window. Viewport: below
900 pixels the store header hides its "Sign in" link, so the first test is red only on the small runner. Time zone:
the second test formats the expected due date with `toLocaleDateString()`, which uses the time zone of the machine
running the test, while Orderly shows dates in UTC. With `TZ=Asia/Kolkata` it passes; with `TZ=America/New_York` it
asks for "Jan 14, 2026" and fails. The fixes: `pinned.config.ts` sets `viewport`, `locale` and `timezoneId` after the
device in `use`, and `machine.spec.ts` pins its window and formats the expected date in UTC. `timezoneId` changes
the browser only; the test process follows `TZ`, which is why the fix is in the test's own date code.

## Commands on camera

```sh
npx playwright test -c course/lessons/38-06-passes-locally-fails-in-ci-2-viewport-fonts-time-zone/machine.config.ts
TZ=Asia/Kolkata npx playwright test -c course/lessons/38-06-passes-locally-fails-in-ci-2-viewport-fonts-time-zone/machine.config.ts --project=laptop
TZ=America/New_York npx playwright test -c course/lessons/38-06-passes-locally-fails-in-ci-2-viewport-fonts-time-zone/machine.config.ts --project=laptop
TZ=America/New_York npx playwright test -c course/lessons/38-06-passes-locally-fails-in-ci-2-viewport-fonts-time-zone/pinned.config.ts
```

Real results on 2026-12-12 (macOS, whose own time zone is America/New_York, fresh Orderly each run).

Both projects, no `TZ`, exit 1. The due-date test fails on this Mac too, because the Mac is west of UTC:

```text
  ✓  1 [laptop] › …/machine.red.ts:6:1 › the store shows Sign in (107ms)
  ✘  2 [small-runner] › …/machine.red.ts:6:1 › the store shows Sign in (5.1s)
  ✘  3 [laptop] › …/machine.red.ts:15:1 › ORD-1040 shows its due date (5.1s)
  ✘  4 [small-runner] › …/machine.red.ts:15:1 › ORD-1040 shows its due date (5.1s)
    Locator: getByRole('banner').getByRole('link', { name: 'Sign in' })
    Error: element(s) not found
  3 failed
  1 passed (11.1s)
```

`TZ=Asia/Kolkata`, laptop only, exit 0:

```text
  ✓  1 [laptop] › …/machine.red.ts:6:1 › the store shows Sign in (93ms)
  ✓  2 [laptop] › …/machine.red.ts:15:1 › ORD-1040 shows its due date (117ms)
  2 passed (852ms)
```

`TZ=America/New_York`, laptop only, exit 1:

```text
  ✘  2 [laptop] › …/machine.red.ts:15:1 › ORD-1040 shows its due date (5.1s)
    Locator: getByRole('row', { name: /ORD-1040/ }).getByTitle('Jan 14, 2026')
    Error: element(s) not found
  1 failed
  1 passed (5.8s)
```

Pinned config, `TZ=America/New_York`, exit 0:

```text
  ✓  1 …/machine.spec.ts:7:1 › the store shows Sign in (100ms)
  ✓  2 …/machine.spec.ts:16:1 › ORD-1040 shows its due date (118ms)
  2 passed (871ms)
```

`verify-lesson.py` on 2026-12-12 (`machine.spec.ts` under the repo config): `2 passed (918ms)`, then `VERIFY PASS`.

## Deliberate failure

None. The "before" tests are a committed file of their own (`machine.red.ts`), run only by `machine.config.ts`.

## VERIFY

- Resolved: `viewport` (set after spreading `devices`), `locale` and `timezoneId` in `use`; "affects the browser
  only; set runner timezone with the `TZ` env var" (research/01 Emulation, https://playwright.dev/docs/emulation).
- Resolved: the store hides "Sign in" below 900 pixels: `app/web/src/store.css` (`@media (max-width: 900px)`,
  `.store-signin { display: none; }`) and an accessibility snapshot of the banner at 1280 and at 800 pixels.
- Resolved: Orderly formats every date in UTC with the `en-US` locale (`app/web/src/lib/format.ts`: "the same data
  renders the same text on every machine and in every time zone"). So `timezoneId` cannot move Orderly's due label;
  the off-by-one comes from the test's own date code under `TZ`. ORD-1040's title "Jan 15, 2026" is from the real
  page (and lesson 22.1).
- Changed from the outline: Orderly has no responsive hamburger menu and no visual gallery; the viewport example is
  the store's hidden Sign in link, and the fonts example moves to 38.7 (Linux and macOS baselines of one page).
- Open (outline VERIFY): the GitHub runner's default time zone and its installed fonts are not in the research
  files and were not measured; nothing here states them. Log them from a real CI run before saying them on camera.
- Open: local and CI screenshots side by side in a trace need a CI run.
