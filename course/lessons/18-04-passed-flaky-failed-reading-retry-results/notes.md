# 18.4 Passed, flaky, failed: reading retry results

- **Type:** demo
- **Code:** `order-toast.spec.ts`, `orders-page.spec.ts`, `retries.config.ts`
- **Playwright:** 1.66.0

## What it demonstrates

The three result categories. "the orders page opens" passes on its first attempt: passed. "the order toast"
places an order and expects the toast "Order ORD-1041 placed"; on its first attempt Orderly's delay switch is
planted (every API call of the page 6 s late), the 5-second assertion gives up, the worker is replaced and the
retry passes: flaky. The same test with the delay on every attempt fails every attempt: failed. Retries are set
at three levels: `retries` in the config (`retries.config.ts`, CI only), `--retries` on the command line, and
`test.describe.configure({ retries: 1 })` for one file. A `beforeEach` reads `testInfo.retry` to know it is a
retry. The planted delay is said out loud on camera: it stands in for a slow moment on a real server.

## Commands on camera

```sh
npx playwright test -c course/lessons/18-04-passed-flaky-failed-reading-retry-results/retries.config.ts
npx playwright show-report
```

Real result on 2026-12-12 (paths shortened):

```text
Running 2 tests using 2 workers

  ✓  1 orders-page.spec.ts:5:1 › the orders page opens (126ms)
  ✘  2 order-toast.spec.ts:22:1 › the order toast (17.9s)
Attempt 2: no delay
  ✓  3 order-toast.spec.ts:22:1 › the order toast (retry #1) (313ms)

  1) order-toast.spec.ts:22:1 › the order toast

    Error: expect(locator).toHaveText(expected) failed

    Locator:  getByRole('status', { name: 'Notifications' })
    Expected: "Order ORD-1041 placed"
    Received: ""
    Timeout:  5000ms
...
  1 flaky
    order-toast.spec.ts:22:1 › the order toast
  1 passed (19.2s)
```

The exit code was 0: a flaky test does not fail the run. The same command with `--retries=0` gave exactly the
same result (the file's `test.describe.configure({ retries: 1 })` wins over the command line for that file).
See VERIFY for `verify-lesson.py`. TODO(recording): the HTML report with the flaky label, both attempts, and the
trace of the retry (`trace: 'on-first-retry'`).

`python3 course/tools/verify-lesson.py course/lessons/18-04-passed-flaky-failed-reading-retry-results` on 2026-12-12: `1 flaky`, `1 passed (19.3s)`, then `VERIFY PASS`.

## Deliberate failure

"Failed": the delay on every attempt. In `order-toast.spec.ts` (do not commit): old text
`  if (testInfo.retry === 0) {`, new text `  if (testInfo.retry >= 0) {`. Then
`npx playwright test -c course/lessons/18-04-passed-flaky-failed-reading-retry-results/retries.config.ts --retries=1 order-toast`.
Real output on 2026-12-12 (paths shortened):

```text
Running 1 test using 1 worker

  ✘  1 order-toast.spec.ts:22:1 › the order toast (17.9s)
  ✘  2 order-toast.spec.ts:22:1 › the order toast (retry #1) (18.0s)
...
    Retry #1 ───────────────────────────────
    Error: expect(locator).toHaveText(expected) failed
...
    attachment #2: trace (application/zip) ──
    test-results/order-toast-the-order-toast-retry1/trace.zip
...
  1 failed
    order-toast.spec.ts:22:1 › the order toast
```

## VERIFY

- Resolved (research/01 Retries, https://playwright.dev/docs/test-retries): categories "passed", "flaky" (failed
  first, passed on retry), "failed"; retries off by default; `--retries=3` / config `retries`;
  `test.describe.configure({ retries: 2 })`; `testInfo.retry` "available to any test, hook or fixture"; on a
  failure the worker is discarded and a new one starts with the retry.
- Resolved by real runs: `--retries=0` does not override `test.describe.configure({ retries: 1 })`.
- Resolved: the delay switch is Orderly's `orderly.delay` localStorage key (app/README.md), toast text
  "Order ORD-1041 placed" in the status region "Notifications", order flow labels from the running app.
- Open: the outline wants `testInfo.retry` used "to clean up before a second attempt". Every attempt here makes a
  fresh workspace, so there is nothing to clean; the hook only uses it to know it is a retry (and to plant the
  delay on the first try). The docs' `if (testInfo.retry) await cleanSomeCachesOnTheServer();` is shown on the
  docs page.
- Open: the disappearing toast is planted, not a natural flake; say so on camera.
