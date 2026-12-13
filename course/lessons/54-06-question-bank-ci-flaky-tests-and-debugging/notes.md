# 54.6 Question bank: CI, flaky tests and debugging

- **Type:** interview
- **Code:** `answers.spec.ts`, `.github/workflows/ci.yml`, `.github/workflows/lesson-37-4-merge-reports.yml`
- **Playwright:** 1.66.0

## What it demonstrates

The answers checked against this repository's real files. `ci.yml` (parsed with `yaml`): the report upload runs
`if: ${{ !cancelled() }}`, no step caches browsers, browsers are installed with
`npx playwright install --with-deps chromium`, and the job has no `timeout-minutes`. The 37.4 workflow: four
shards in a matrix, and a merge job that needs them, runs `if: ${{ !cancelled() }}` and calls `merge-reports`.
`playwright.config.ts`: `globalTimeout` one hour, `trace: 'on-first-retry'`, retries and workers set only on CI.
A test with `retries: 1` fails once and passes on retry, and the summary reports it as flaky.

## Commands on camera

```sh
npx playwright test course/lessons/54-06-question-bank-ci-flaky-tests-and-debugging
```

Real result on 2026-12-13: `1 flaky`, `3 passed (2.0s)`. Logged lines:

```text
upload runs if: ${{ !cancelled() }}
job timeout-minutes: none
shards: 1, 2, 3, 4
merge job needs: playwright-tests
globalTimeout: 3600000 ms
trace: on-first-retry
retries here: 0
workers here: default
attempt 0
attempt 1
```

Run on the Mac with the same settings the recording worker uses (testDir = this folder, chromium, 1 worker, no retries in the config, video on, slowMo 500) against a fresh Orderly (in-memory database, seed 2026-01-15) started on a scratch port, because the shared Orderly on port 4100 was being restarted by other runs at the time.

## Deliberate failure

None (the flaky test's first attempt fails on purpose).

## VERIFY

- Resolved: the workflow and config values above are read from the files at run time.
- Resolved: the docs' advice against caching browsers (36.6), `globalTimeout` over `timeout-minutes` (36.8),
  `!cancelled()` (36.2), `on-first-retry` (31.2), blob and merge-reports (37.3, 37.4) as in those lessons.
- Open: the default reporters, `--only-changed` and empty shards are answered in the film only.
