# 16.2 Cross-browser runs: Chromium, Firefox, WebKit

- **Type:** demo
- **Code:** `three-browsers.config.ts`, `date-picker.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

One test, three engines. `date-picker.spec.ts` opens Orderly's order form, opens the custom calendar ("Choose
date") and picks day 15; the due-date field then holds that date. `three-browsers.config.ts` runs it in three
projects built from `devices['Desktop Chrome']`, `devices['Desktop Firefox']` and `devices['Desktop Safari']`.
Firefox and WebKit here are Playwright's own builds, not branded Firefox or Safari. Then one engine only with
`--project=firefox`. (The course's own config has the same three projects, with firefox and webkit
`default: false`.)

## Commands on camera

```sh
npx playwright install webkit
npx playwright test -c course/lessons/16-02-cross-browser-runs-chromium-firefox-webkit/three-browsers.config.ts
npx playwright test -c course/lessons/16-02-cross-browser-runs-chromium-firefox-webkit/three-browsers.config.ts --project=firefox
```

Real results on 2026-12-12 (paths shortened):

- `--project=webkit --project=chromium`: `Running 2 tests using 2 workers`, `✓ [chromium] … (202ms)`,
  `✓ [webkit] … (400ms)`, `2 passed (1.2s)`.
- All three projects: chromium and webkit passed; firefox FAILED TO LAUNCH on the build machine (not a test
  failure): `[err] Could not find profile folder.` and `<process did exit: exitCode=1, signal=null>` for
  `firefox-1586`. `1 failed`, `2 passed (1.2s)`. See Open.
- `npx playwright install webkit` was not run here (both browsers were already installed).

`python3 course/tools/verify-lesson.py course/lessons/16-02-cross-browser-runs-chromium-firefox-webkit` on 2026-12-12: `1 passed (919ms)` (chromium only), then `VERIFY PASS`.

## Deliberate failure

None.

## VERIFY

- Resolved (research/01 Projects, https://playwright.dev/docs/test-projects; Browsers): the three device names,
  "Playwright will run all projects by default", `--project=firefox`; `npx playwright install` takes browser names.
- Resolved: names from the running app: button "Open calendar", dialog "Choose date", day buttons named with the
  full date ("Tuesday, December 15, 2026"), field "Due date" with `data-value="YYYY-MM-DD"` (app/web/TESTIDS.md).
  The calendar opens on the browser's current month, so the test picks day 15 by name pattern and checks the ISO
  value ends in `-15`.
- Open (blocks filming): Firefox 1.66 (`firefox-1586`) does not start on the machine that verified this lesson
  ("Could not find profile folder."). Reinstall it (`npx playwright install --force firefox`) and run the
  three-project command again; it must show `3 passed` before recording.
- Open: the side-by-side browser shot of the date picker in three engines is TODO(recording).
