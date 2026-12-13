# 30.10 What a failure does to a worker

- **Type:** demo
- **Code:** `worker-restart.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

One Orderly file with a logging `beforeAll`, a `beforeEach` that prints the worker index and `testInfo.retry`, and
three tests (customers, orders, tasks). The file opts out of the repo's `fullyParallel` with
`test.describe.configure({ mode: 'default', retries: 1 })`, so all three run in order in one worker. The orders
test meets Orderly's fault switch on its first attempt (planted, marked in the code). The run shows the failure
throwing away worker 0, a new worker 1 starting, `beforeAll` running again there, the retry passing in worker 1,
and the third test continuing in worker 1. The result is `1 flaky`, `2 passed`.

## Commands on camera

```sh
npx playwright test course/lessons/30-10-what-a-failure-does-to-a-worker --project=chromium
npx playwright test course/lessons/30-10-what-a-failure-does-to-a-worker --project=chromium --headed
npx playwright show-report
```

Real output on 2026-12-12, the same spec run against a scratch Orderly on another port (`…` replaces the path),
the log lines:

```text
Running 3 tests using 1 worker

beforeAll in worker 0
customers: worker 0, retry 0
  ✓  1 [chromium] › …/worker-restart.spec.ts:23:1 › customers
orders: worker 0, retry 0
  ✘  2 [chromium] › …/worker-restart.spec.ts:30:1 › orders (5.1s)
beforeAll in worker 1
orders: worker 1, retry 1
  ✓  3 [chromium] › …/worker-restart.spec.ts:30:1 › orders (retry #1)
tasks: worker 1, retry 0
  ✓  4 [chromium] › …/worker-restart.spec.ts:44:1 › tasks

  1 flaky
  2 passed
```

Through `course/tools/verify-lesson.py` on 2026-12-12 (fresh Orderly on port 4100): `1 flaky`, `2 passed (6.5s)`,
VERIFY PASS.

The `--headed` run and the report's flaky mark were not watched here. TODO(recording): the browser window closing
after the failure and a new one opening, and the HTML report marking `orders` flaky.

## Deliberate failure

The same file without retries. Edit `worker-restart.spec.ts` (do not commit it):

- old text: `test.describe.configure({ mode: 'default', retries: 1 });`
- new text: `test.describe.configure({ mode: 'default' });`

Real output on 2026-12-12 (against a scratch Orderly on another port, so `…` replaces the path): the worker is
still replaced and `beforeAll` still runs twice, but nothing is retried and the run is red.

```text
Running 3 tests using 1 worker
beforeAll in worker 0
customers: worker 0, retry 0
  ✓  1 [chromium] › …/worker-restart.spec.ts:23:1 › customers (113ms)
orders: worker 0, retry 0
  ✘  2 [chromium] › …/worker-restart.spec.ts:30:1 › orders (5.1s)
beforeAll in worker 1
tasks: worker 1, retry 0
  ✓  3 [chromium] › …/worker-restart.spec.ts:44:1 › tasks (113ms)
    Error: expect(locator).toBeVisible() failed
    Locator: getByRole('row', { name: /ORD-1040/ })
    Expected: visible
    Timeout: 5000ms
  1 failed
  2 passed (5.9s)
```

## VERIFY

- Resolved: https://playwright.dev/docs/test-retries (research/01, Retries): "On any test failure Playwright
  discards the entire worker process (with the browser) and starts a new one; `beforeAll` runs again in the new
  worker; with retries enabled the new worker starts by retrying the failed test". The real run shows exactly that.
- Resolved: `test.describe.configure({ mode: 'default' })` opts out of fully parallel, and `retries` in
  `test.describe.configure` (research/01, Parallelism and Retries). `testInfo.workerIndex` and `testInfo.retry`
  are documented there too. A restarted worker gets a new `workerIndex` (0, then 1 in the run).
- Resolved: the fault switch: with `localStorage` key `orderly.fail` set, the web app sends `x-orderly-fail` on its
  API calls (app/README.md, app/web/src/api/client.ts). The orders page then shows "Orders failed to load: Forced
  failure: …" and an empty table, so the row `ORD-1040` (the newest seeded order) never appears.
- Not mentioned, on purpose (outline VERIFY): `retryStrategy: 'deferred'` and conditional `retries` rules. They
  are in the 1.66 GitHub release only (research/01 section 2); how they change where a retry runs was not checked
  on a real run, so the lecture does not mention them.
- Open: the `--headed` browser restart and the report, TODO(recording).
