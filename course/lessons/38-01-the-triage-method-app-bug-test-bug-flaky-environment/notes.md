# 38.1 The triage method: app bug, test bug, flaky, environment

- **Type:** demo
- **Code:** `four-red.red.ts`, `triage.config.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Four red tests, one per bucket, so each failure's own output shows the bucket. App bug: a planted defect, the
test asks Orderly's fault switch (header `x-orderly-fail: 500`, added to the customers call with `route.continue`)
to make the customers API answer 500, and the test sees 500 where it expects 200. Test bug: the test assumes
Export CSV is a link, but it is a button, so the locator finds nothing. Flaky: retries 1 for one test that fails on
the first try and passes on the retry, so the summary marks it flaky. Environment: a request to port 4199, where
nothing runs, fails with connection refused before any app code is involved. The file ends in `.red.ts` and only
`triage.config.ts` matches it, so the course's normal run stays green.

## Commands on camera

```sh
npx playwright test -c course/lessons/38-01-the-triage-method-app-bug-test-bug-flaky-environment/triage.config.ts
```

Real result on 2026-12-13 (macOS, Orderly with a fresh in-memory database), exit 1, key lines:

```text
Running 4 tests using 1 worker
  ✘  1 [chromium] › …/four-red.red.ts:13:1 › the customers table opens (163ms)
  ✘  2 [chromium] › …/four-red.red.ts:29:1 › export the customers (5.1s)
  ✘  3 [chromium] › …/four-red.red.ts:41:3 › the dashboard loads (148ms)
  ✓  4 [chromium] › …/four-red.red.ts:41:3 › the dashboard loads (retry #1) (123ms)
  ✘  5 [chromium] › …/four-red.red.ts:49:1 › the health check answers (3ms)
  1) the customers table opens   Expected: 200  Received: 500
  2) export the customers        Error: expect(locator).toBeVisible() failed
                                 Locator: getByRole('link', { name: 'Export CSV' })
                                 Error: element(s) not found
  3) the health check answers    AggregateError: apiRequestContext.get: connect ECONNREFUSED ::1:4199
  4) the dashboard loads         Error: first try loses  Expected: 1  Received: 0
  3 failed
  1 flaky
```

## Deliberate failure

The whole run is red on purpose (the walk records it with `expect_fail`). Nothing to revert.

## VERIFY

- Resolved: Orderly's fault switch (`app/server/src/app.ts`): with the test API on, any `/api/*` call with
  `x-orderly-fail: <400-599>` answers that status ("Forced failure: ..."); `/api/version` lists `failSwitch: true`.
- Resolved: on `/customers`, Export CSV is a button (accessibility snapshot); the list call is
  `GET /api/customers?page=1&pageSize=10&sort=name&order=asc`.
- Resolved: passed on retry is reported as flaky (https://playwright.dev/docs/test-retries).
- Open: on Linux the refused connection may print only `127.0.0.1:4199`.
