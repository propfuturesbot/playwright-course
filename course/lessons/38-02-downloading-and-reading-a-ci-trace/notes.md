# 38.2 Downloading and reading a CI trace

- **Type:** demo
- **Code:** `dashboard.red.ts`, `ci-trace.config.ts`, `dashboard.spec.ts`, `.github/workflows/ci.yml`
- **Playwright:** 1.66.0

## What it demonstrates

A slow-dashboard test that fails the way it would on a runner, read through its trace. `ci-trace.config.ts` uses
the course's CI settings (`retries: 1`, `trace: 'on-first-retry'`, an HTML report), so the red test leaves a
`trace.zip` on its retry. `dashboard.red.ts` reads the report badge once with `textContent()` while the sales report
is still loading. In the trace the action list ends at "Get text content" and the failing "Expect", and the Network
tab shows `GET /api/reports/sales` with no response yet. `dashboard.spec.ts` is the fix the trace points to: a
web-first assertion that retries until "Report status: Ready". The red file uses the `.red.ts` suffix so the repo
config never runs it; only `ci-trace.config.ts` does.

## Commands on camera

```sh
npx playwright test -c course/lessons/38-02-downloading-and-reading-a-ci-trace/ci-trace.config.ts
npx playwright show-report
npx playwright show-trace test-results/dashboard.red.ts-the-sales-report-is-ready-retry1/trace.zip
npx playwright test course/lessons/38-02-downloading-and-reading-a-ci-trace/dashboard.spec.ts
```

Real result of the first command on 2026-12-12 (macOS, fresh Orderly), exit code 1:

```text
Running 1 test using 1 worker

  ✘  1 …/dashboard.red.ts:6:1 › the sales report is ready (134ms)
  ✘  2 …/dashboard.red.ts:6:1 › the sales report is ready (retry #1) (151ms)

    Error: expect(received).toBe(expected) // Object.is equality

    Expected: "Report status: Ready"
    Received: "Report status: Running"

    attachment #2: trace (application/zip) ───────────
    test-results/dashboard.red.ts-the-sales-report-is-ready-retry1/trace.zip
    Usage:

        npx playwright show-trace test-results/dashboard.red.ts-the-sales-report-is-ready-retry1/trace.zip

  1 failed
```

Only the retry has a trace, as `on-first-retry` says. The `test-results/` folder is written in the directory the
command runs from (the repo root here), and the HTML report to `playwright-report/`.

The trace's content was read from the same red run inside the Linux Playwright container on 2026-12-12 (the
`trace.zip` unpacked and its network log read): `/api/reports/sales` has no response status (still pending) while
`/api/reports/status`, `/api/widgets/rates`, `/api/orders` and the others answered 200; the actions are POST (the
sign-in), Navigate, Get text content, Expect "toBe" (with the error).

`verify-lesson.py` on 2026-12-12: `1 passed (5.2s)`, then `VERIFY PASS` (the fixed `dashboard.spec.ts` under the repo config).

`show-report` and `show-trace` open a browser and wait for a person: not run here. TODO(recording): the report's
trace icon, the trace viewer's action list, Before and After snapshots and Network tab, and the same zip dropped
on https://trace.playwright.dev.

## Deliberate failure

None. The red test is a committed file of its own (`dashboard.red.ts`), run only by `ci-trace.config.ts`.

## VERIFY

- Resolved: `trace: 'on-first-retry'` with `retries: 1` produces a trace per retried test, and `trace: 'on'` is
  "not recommended as it's performance heavy" (research/01 Trace viewer). The real run made exactly one zip, on
  `retry #1`.
- Resolved: three ways to open a trace (research/01 Trace viewer and Trace viewer intro):
  `npx playwright show-trace path/to/trace.zip`, the trace icon in `npx playwright show-report`, and
  https://trace.playwright.dev (drag and drop, loads in the browser, nothing sent out). `show-trace` is in the
  1.66.0 CLI.
- Resolved: the course workflow uploads `playwright-report/` with `actions/upload-artifact@v5`
  (`.github/workflows/ci.yml`); the HTML report carries the traces of the retried tests.
- Resolved: the badge test id `report-status`, the text "Report status: Running" / "Report status: Ready" and the
  table "Sales by category" are from the running app (accessibility snapshot, 2026-12-12).
- Open: the red run on the course repo's GitHub Actions page and the artifact download need a push and a person;
  not done here. Record the run ID in `docs/VERIFIED.md`.
