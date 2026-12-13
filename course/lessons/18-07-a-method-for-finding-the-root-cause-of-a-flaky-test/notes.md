# 18.7 A method for finding the root cause of a flaky test

- **Type:** demo
- **Code:** `order-saved.flaky.ts`, `order-saved.spec.ts`, `place-order.ts`, `method.config.ts`
- **Playwright:** 1.66.0

## What it demonstrates

The fixed method on one test: reproduce, widen the race, read the trace, name the cause, fix, prove.
`order-saved.flaky.ts` places an order in the UI and asks the API for the order count right after clicking
"Place order": it assumes the save is finished the moment the button is clicked. On a fast laptop it passes every
time (the "fails only on CI" story). Step 2 widens the race without touching the test: the `slow-api` project
turns on Orderly's delay switch (`orderly.delay` = 2000 in the page's local storage, set through `storageState`),
so the UI's own save is 2 s late while the test's API check is not. Now it fails every time, and the trace of the
failed attempt shows the API read finishing before the delayed `POST /api/orders`. The cause: the test checks
before the user-visible confirmation. The fix (`order-saved.spec.ts`) waits with a web-first assertion for the
heading "Order ORD-1041", then asks the API. Proof: the fixed test passes in both projects with `--repeat-each`.

## Commands on camera

```sh
npx playwright test -c course/lessons/18-07-a-method-for-finding-the-root-cause-of-a-flaky-test/method.config.ts --project=as-is --repeat-each=20 --reporter=dot
npx playwright test -c course/lessons/18-07-a-method-for-finding-the-root-cause-of-a-flaky-test/method.config.ts --project=slow-api --repeat-each=5 --reporter=dot
npx playwright test -c course/lessons/18-07-a-method-for-finding-the-root-cause-of-a-flaky-test/method.config.ts --project=slow-api order-saved.flaky
npx playwright show-trace test-results/order-saved.flaky.ts-the-new-order-is-saved-slow-api/trace.zip
```

Real results on 2026-12-12 (paths shortened):

- `as-is`, 20 repeats of both files: `Running 40 tests using 9 workers`, 40 dots, `40 passed (5.4s)`. The race is
  invisible here.
- `slow-api`, 5 repeats: dots `FFFFF·····` (the five failures are the `.flaky.ts` test, the five passes the fixed
  test), `5 failed`, `5 passed (15.8s)`. Each failure:

  ```text
    1) [slow-api] › order-saved.flaky.ts:8:1 › the new order is saved

      Error: expect(received).toBe(expected) // Object.is equality

      Expected: 41
      Received: 40
  ...
      attachment #2: trace (application/zip) ──
      test-results/order-saved.flaky.ts-the-new-order-is-saved-slow-api/trace.zip
  ```

- The single `slow-api` run: `✘  1 [slow-api] › order-saved.flaky.ts:8:1 › the new order is saved (4.9s)`,
  `1 failed`; its trace is kept (`trace: 'retain-on-failure'`).
- The fixed test with the course config: see VERIFY for `verify-lesson.py`.

TODO(recording): the trace viewer on the failed attempt (Network tab: the slowed `POST /api/orders`) and Orderly
`/orders/new` with the DevTools Network panel and the delay switch on.

`python3 course/tools/verify-lesson.py course/lessons/18-07-a-method-for-finding-the-root-cause-of-a-flaky-test` on 2026-12-12: `1 passed (1.0s)` (only `order-saved.spec.ts` matches the course config), then `VERIFY PASS`.

## Deliberate failure

`order-saved.flaky.ts` is the "before" version and fails on purpose in the `slow-api` project (output above).
It ends in `.flaky.ts`, so the course's main suite never runs it.

## VERIFY

- Resolved (outline VERIFY): Orderly's switches are real and named in app/README.md: request headers
  `x-orderly-delay: <ms>` (at most 10000) and `x-orderly-fail: <status>`, accepted only on `/api` while the test
  API is on; the web app sends them on its own calls when `localStorage` has `orderly.delay` / `orderly.fail`.
  This lesson turns the switch on through the project's `storageState` (`origins[].localStorage`), so only the
  UI's calls are slowed.
- Resolved: `--repeat-each`, traces with `retain-on-failure`, `show-trace` (research/01 test-cli and Trace viewer).
- Resolved by real runs: as-is 0 failures in 20; slow-api 5 of 5 for the flaky version, 0 of 5 for the fixed one.
- Open: the outline says "toast late"; the root cause shown here is the API check racing the save. The toast and
  the heading are what the fix waits for.
