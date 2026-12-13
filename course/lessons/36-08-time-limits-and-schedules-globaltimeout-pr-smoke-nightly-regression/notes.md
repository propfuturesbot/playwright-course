# 36.8 Time limits and schedules: `globalTimeout`, PR smoke, nightly regression

- **Type:** demo
- **Code:** `timeouts.config.ts`, `suite.spec.ts`, `pr-smoke.yml`, `nightly.yml`
- **Playwright:** 1.66.0

## What it demonstrates

`timeouts.config.ts` sets `globalTimeout: 60 * 60 * 1000`, so Playwright stops a stuck run itself and the
reporters still write; the two workflows set no `timeout-minutes`, which would kill the runner and lose the
report. `suite.spec.ts` tags two tests `@smoke`. `pr-smoke.yml` runs only those on every pull request
(`--grep @smoke`); `nightly.yml` runs everything at 02:00 UTC (`schedule` with `cron: '0 2 * * *'`) and on demand
(`workflow_dispatch`). Both upload their report with `if: ${{ !cancelled() }}`. A run given a tiny global timeout
on the command line shows the point: it stops, says why, and the HTML report is still there.

## Commands on camera

```sh
CI=1 npx playwright test -c course/lessons/36-08-time-limits-and-schedules-globaltimeout-pr-smoke-nightly-regression/timeouts.config.ts --grep @smoke
CI=1 npx playwright test -c course/lessons/36-08-time-limits-and-schedules-globaltimeout-pr-smoke-nightly-regression/timeouts.config.ts
```

Real results on 2026-12-12 (fresh Orderly each run):

```text
--grep @smoke
Running 2 tests using 1 worker
  ✓  1 [chromium] › …/suite.spec.ts:12:1 › the dashboard opens @smoke (115ms)
  ✓  2 [chromium] › …/suite.spec.ts:19:1 › customers can be searched @smoke (908ms)
  2 passed (1.7s)

everything
Running 3 tests using 1 worker
  ✓  1 [chromium] › …/suite.spec.ts:12:1 › the dashboard opens @smoke (125ms)
  ✓  2 [chromium] › …/suite.spec.ts:19:1 › customers can be searched @smoke (916ms)
  ✓  3 [chromium] › …/suite.spec.ts:29:1 › the sales report loads (3.4s)
  3 passed (5.1s)
```

`python3 course/tools/verify-lesson.py course/lessons/36-08-time-limits-and-schedules-globaltimeout-pr-smoke-nightly-regression` on 2026-12-12 (repository config, chromium):
`3 passed (4.2s)`, then `VERIFY PASS`.

## Deliberate failure

A run that hits its global timeout, with nothing edited: the limit is given on the command line.

```sh
CI=1 npx playwright test -c course/lessons/36-08-time-limits-and-schedules-globaltimeout-pr-smoke-nightly-regression/timeouts.config.ts --global-timeout 2000
```

Real output on 2026-12-12 (the HTML report folder was deleted first; afterwards it held `index.html`):

```text
Running 3 tests using 1 worker

  ✓  1 [chromium] › …/suite.spec.ts:12:1 › the dashboard opens @smoke (116ms)
  ✓  2 [chromium] › …/suite.spec.ts:19:1 › customers can be searched @smoke (902ms)
Timed out waiting 2s for the test suite to run
Timed out waiting 2s for the teardown for test suite to run

  1 did not run
  2 passed (2.0s)
  2 errors were not a part of any test, see above for details
```

Playwright stopped itself, printed the reason, and still wrote the report. The slow sales-report test "did not
run". A runner killed by `timeout-minutes` would leave no report at all.

## VERIFY

- Resolved: "Always set a global timeout in CI", the `globalTimeout: 60 * 60 * 1000` line with its comment, "The
  examples below therefore do not set a job-level timeout such as `timeout-minutes`", and "If you do add one, keep it
  comfortably above `globalTimeout`" are from the docs source of https://playwright.dev/docs/ci, read 2026-12-12.
- Resolved: `--global-timeout <timeout>` and `--grep` are in `npx playwright test --help` (1.66.0); tags with
  `{ tag: '@smoke' }` are on https://playwright.dev/docs/test-annotations.
- Resolved (outline VERIFY, schedule): `on.schedule` with `- cron: '...'` is from GitHub's workflow syntax docs
  (read 2026-12-12): POSIX cron, UTC by default, runs on the latest commit of the default branch, shortest interval
  every 5 minutes. `workflow_dispatch` is the same page's manual trigger. Wildcard paths in `upload-artifact`'s
  `path` are in its README ("Upload using a Wildcard Pattern").
- Open: the two workflows in the real Actions tab, and one real scheduled run. Not run here. TODO(recording).

## Real run on GitHub Actions

- Real runs (2026-12-13, started by hand): https://github.com/propfuturesbot/playwright-course/actions/runs/49126802737 (`lesson-36-8-pr-smoke.yml`: `workflow_dispatch` plus `pull_request` limited to this folder's paths): `2 passed (3.6s)`, artifact `smoke-report`; https://github.com/propfuturesbot/playwright-course/actions/runs/49126805538 (`lesson-36-8-nightly.yml`, the same `schedule` cron `0 2 * * *` and `workflow_dispatch`): `3 passed (7.4s)`, artifact `regression-report`. The first scheduled run is due 2026-12-14 02:00 UTC (not recorded). Output in `ci-run.txt` / `ci-log.txt`. Recorded by `course/video/captures/36-08`.
