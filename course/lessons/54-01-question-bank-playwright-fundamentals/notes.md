# 54.1 Question bank: Playwright fundamentals

- **Type:** interview
- **Code:** `answers.spec.ts`
- **Playwright:** 1.66.0

Added 2026-12-13 (owner rule: every lecture shows real code and a real run).

## What it demonstrates

Five tests, each backing a group of opening-round answers. Library versus Test: `chromium.launch()` from the
library, a page, Orderly's sign-in page title logged, and `browser.close()` by hand. Versions in step: the test logs
`testInfo.config.version` (1.66.0), `process.version` and the browser's name and version. Contexts: a test's page
starts with no cookies, and `/customers` sends it to `/login`. Timeouts: `testInfo.timeout` is 30000 ms, and an
assertion on text that does not exist gives up with `Timeout: 5000ms` (the default expect timeout); the error is
turned into a value with `.then`, so the test itself passes. Old habits: `fill` plus a web-first `toHaveCount`
on the customers search, in place of element handles, `type` and fixed waits.

## Commands on camera

```sh
npx playwright test course/lessons/54-01-question-bank-playwright-fundamentals
```

Real result:

```text
Running 5 tests using 1 worker
library: Sign in · Orderly
  ✓  1 [chromium] › answers.spec.ts:10:1 › library: you launch, you close (641ms)
playwright 1.66.0
node v22.23.5
chromium 160.0.8195.19
  ✓  2 [chromium] › answers.spec.ts:22:1 › runner: versions in step (0ms)
cookies at start: 0
  ✓  3 [chromium] › answers.spec.ts:30:1 › context: every test starts clean (728ms)
test timeout: 30000 ms
Timeout: 5000ms
  ✓  4 [chromium] › answers.spec.ts:38:1 › timeouts: test and expect (6.1s)
  ✓  5 [chromium] › answers.spec.ts:50:1 › modern: fill, then assert (1.2s)
  5 passed (9.0s)
```

Run on 2026-12-13 on the Mac with the same settings the recording worker uses (testDir = this folder, chromium, 1 worker, no retries, video on, slowMo 500) against a fresh Orderly (in-memory database, seed 2026-01-15) started on a scratch port, because the shared Orderly on port 4100 was being restarted by other runs at the time. Earlier the same day the tests also passed with `npx playwright test <folder> --project=chromium --workers=1` against port 4100.

## Deliberate failure

None.

## VERIFY

- Resolved: default timeouts 30 s per test and 5 s per expect (18.1), confirmed by the logged values.
- Open: the Node and Chromium versions on the Linux recording worker may differ from the Mac values above; the
  narration does not state them.
- Open: questions on codegen, trace modes and UI mode are answered in the film only (they need tool windows).
