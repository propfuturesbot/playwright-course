# 2.5 What Playwright is: Playwright Test, Playwright Library and the browsers

- **Type:** demo
- **Code:** `browsers.config.ts`, `sign-in.spec.ts`
- **Playwright:** 1.66.0

Added 2026-12-13 (owner rule: every lecture shows real code and a real run).

## What it demonstrates

Playwright Test (`@playwright/test`) running one sign-in test on all three browser engines. `browsers.config.ts`
has three projects: chromium (Desktop Chrome), firefox (Desktop Firefox) and webkit (Desktop Safari). The test
imports `test` and `expect` from `@playwright/test`, takes the `page` the runner hands it (no launch, no close in
the test), prints `browserName` and `browser.version()`, signs in through Orderly's login form as the seeded admin
and waits with a web-first assertion for `/dashboard`. One command runs it once per project. The Library is only
named in the comments and narration (a standalone script would launch and close its own browser); it is not run.

## Commands on camera

```sh
npx playwright test -c course/lessons/02-05-what-playwright-is-playwright-test-playwright-library-and-the-browsers/browsers.config.ts
```

Real results on 2026-12-13 (macOS, Orderly on port 4100, paths shortened):

- `--project=chromium --project=webkit`:

```text
Running 2 tests using 2 workers
chromium 160.0.8195.19
  ✓  2 [chromium] › …/sign-in.spec.ts:5:1 › sign in reaches the dashboard (188ms)
webkit 27.2
  ✓  1 [webkit] › …/sign-in.spec.ts:5:1 › sign in reaches the dashboard (518ms)
  2 passed (924ms)
```

- All three projects: chromium and webkit passed; firefox failed to launch on this Mac (not a test failure):
  `Could not find profile folder.` for `firefox-1586`, the same machine problem lesson 16-02 records. On the
  Linux recording worker Firefox launches (lesson 16-02's recorded three-browser run passed all three).
- The recording uses this config (spec.json "record"), so the run shows all three projects; browser versions on
  Linux differ from the Mac values above, so the narration does not quote them.

## Deliberate failure

None.

## VERIFY

- Resolved: Library versus Test: https://playwright.dev/docs/library; browsers and patched Firefox/WebKit builds:
  https://playwright.dev/docs/browsers; `browserName` fixture and `browser.version()`:
  https://playwright.dev/docs/api/class-fixtures, https://playwright.dev/docs/api/class-browser
- Open: the Firefox launch on this Mac (machine issue, see 16-02).
