# 18.2 `test.setTimeout`, `test.slow` and timeouts for hooks and fixtures

- **Type:** demo
- **Code:** `slow-dashboard.spec.ts`, `slow-dashboard.config.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Orderly's dashboard sales report shows "Report status: Running", then "Report status: Ready" about 4.5 seconds
later, uncomfortably close to the default 5-second assertion timeout. The spec gives time exactly where it is
needed, in each of the places the Timeouts guide names: one assertion gets `{ timeout: 10_000 }`; a `beforeEach`
extends every test of its group with `testInfo.setTimeout(testInfo.timeout + 30_000)`; one test calls
`test.slow()` (triple timeout), another `test.setTimeout(60_000)`; a `beforeAll` sets its own hook timeout with
`test.setTimeout(60_000)` inside the hook. `slow-dashboard.config.ts` shows the run-wide forms, `timeout` and
`expect: { timeout }`, which widen every test at once and so are the last resort.

## Commands on camera

```sh
npx playwright test slow-dashboard.spec.ts --project=chromium
npx playwright test -c course/lessons/18-02-test-settimeout-test-slow-and-timeouts-for-hooks-and-fixtures/slow-dashboard.config.ts
```

Real results on 2026-12-12: first command (course config, 4 workers) `4 passed (5.3s)`, each test about 4.5 s;
`python3 course/tools/verify-lesson.py` on this folder: `VERIFY PASS`. Second command (lesson config, one worker):
`4 passed (18.4s)`.

TODO(recording): Orderly `/dashboard` with the spinner and the badge turning to Ready.

## Deliberate failure

1. Test timeout. In `slow-dashboard.spec.ts`, test "a test with its own limit" (do not commit):
   old text `    test.setTimeout(60_000);` (the one in that test), new text `    test.setTimeout(2_000);`.
   `npx playwright test slow-dashboard.spec.ts --project=chromium -g "own limit"`, real output on 2026-12-12
   (paths shortened):

   ```text
     ✘  1 [chromium] › slow-dashboard.spec.ts:38:3 › demo workspace › a test with its own limit (2.0s)

     1) [chromium] › slow-dashboard.spec.ts:38:3 › demo workspace › a test with its own limit

       Test timeout of 2000ms exceeded.

       Error: expect(locator).toHaveText(expected) failed

       Locator:  getByTestId('report-status')
       Expected: "Report status: Ready"
       Received: "Report status: Running"

       Call log:
         - Expect "toHaveText" getByTestId('report-status') with timeout 10000ms
   ```

   The assertion was allowed 10 seconds, but the test's 2 seconds ran out first.

2. Assertion timeout. Old text `const READY = { timeout: 10_000 };`, new text `const READY = { timeout: 3_000 };`.
   `-g "becomes ready"`, real output on 2026-12-12:

   ```text
     ✘  1 [chromium] › slow-dashboard.spec.ts:26:3 › demo workspace › the report becomes ready (3.1s)

       Error: expect(locator).toHaveText(expected) failed

       Locator:  getByTestId('report-status')
       Expected: "Report status: Ready"
       Received: "Report status: Running"
       Timeout:  3000ms
   ```

## VERIFY

- Resolved (research/01 Timeouts, https://playwright.dev/docs/test-timeouts): test timeout default 30 000 ms;
  `test.setTimeout`; `test.slow()` triples the timeout; the test timeout covers the test, fixture setups and
  `beforeEach`; extend from a hook with `testInfo.setTimeout(testInfo.timeout + 30_000)`; `beforeAll`/`afterAll`
  have their own timeout, changed inside the hook with `test.setTimeout(60000)`; expect timeout default 5 000 ms,
  config `expect: { timeout: 10_000 }`, per assertion `{ timeout: 10_000 }`.
- Resolved: the badge text is "Report status: Running" / "Report status: Ready" (test id `report-status`, see
  app/web/TESTIDS.md); "Ready" alone does not match `toHaveText`. Ready came after about 4.4-4.5 s in every real
  run (Orderly: `ORDERLY_REPORT_READY_MS` default 4000 plus the 1-second polling).
- Resolved: since 1.65, `test.slow()` accepts a description only (`test.slow('...')`); the plain call is used.
- Open: interview question 3 ("why is raising `actionTimeout` rarely the answer") is narration only; nothing in
  this spec sets `actionTimeout`.
