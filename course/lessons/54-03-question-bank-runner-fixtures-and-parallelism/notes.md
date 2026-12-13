# 54.3 Question bank: runner, fixtures and parallelism

- **Type:** interview
- **Code:** `answers.spec.ts`, `playwright.config.ts`
- **Playwright:** 1.66.0

## What it demonstrates

A worker-scoped fixture `users` (one fresh Orderly workspace per worker, logged with the worker index) and a
test-scoped `adminPage` (signed in for each test). A tagged test logs its tags. A describe block with
`retries: 1` has a test that fails on its first attempt: the log shows worker 0 torn down, a new worker 1 setting
the workspace up again, and the retry passing, so the summary says flaky. `test.slow()` triples the 30 s timeout
to 90 s. The last test imports the repo's `playwright.config.ts` and logs `fullyParallel`, the URL `webServer`
waits for, and the trace mode.

## Commands on camera

```sh
npx playwright test course/lessons/54-03-question-bank-runner-fixtures-and-parallelism
```

Real result on 2026-12-13: `1 flaky`, `3 passed (1.3s)`, exit code 0. Logged lines in order:

```text
users: setup in worker 0
test 1 in worker 0
tags: @smoke
attempt 0, worker 0
users: teardown in worker 0
users: setup in worker 1
attempt 1, worker 1
timeout: 90000 ms
fullyParallel: true
webServer waits for: http://localhost:4100/api/health
trace: on-first-retry
users: teardown in worker 1
```

Run on the Mac with the same settings the recording worker uses (testDir = this folder, chromium, 1 worker, no retries in the config, video on, slowMo 500) against a fresh Orderly (in-memory database, seed 2026-01-15) started on a scratch port, because the shared Orderly on port 4100 was being restarted by other runs at the time.

## Deliberate failure

None (the first attempt of "a new worker runs the retry" fails on purpose and passes on retry).

## VERIFY

- Resolved: fixture scopes and `workerInfo` (15.5), a failed test discards its worker (18.3, 30.10), retries and
  flaky (18.3, 18.4), `test.slow()` triples the timeout (14.2), tags (14.3), `webServer.url` (13.5): the real
  log above.
- Resolved: `test.fail()` (an expected failure) did NOT restart the worker in a trial run, so the worker restart
  is shown with a real failure and a retry instead.
- Open: `--last-failed` / `--only-changed` and setup projects are answered in the film only.
