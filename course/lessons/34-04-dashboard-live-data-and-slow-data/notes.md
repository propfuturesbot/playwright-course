# 34.4 Dashboard: live data and slow data

- **Type:** demo
- **Code:** `dashboard.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

The slow half of the dashboard, tested without a single sleep. The stat cards show skeletons (`stat-skeleton`)
and then values; the "Sales report" panel shows a progress bar for about 3 seconds and then its table; the
status badge (`report-status`) polls until "Ready" after about 4 seconds. Retrying assertions with a longer
timeout cover the screen, and `expect.poll` polls `GET /api/reports/status` through `page.request` (same session,
same report clock) until it says `ready`.

The live order feed (WebSocket) half of the lecture is NOT written yet. Orderly has the feed since 2026-12-13
(`/playground/live`, `ws://…/api/live/orders`, app/SPEC.md "Built"; used in 21.8), see VERIFY.

## Commands on camera

```sh
npx playwright test dashboard.spec.ts --reporter=list
npx playwright test dashboard.spec.ts --repeat-each=5
```

Real result on 2026-12-12 (`python3 course/tools/verify-lesson.py`, chromium, fresh Orderly, `…` is the lesson
path), then `VERIFY PASS`:

```text
$ npx playwright test course/lessons/34-04-dashboard-live-data-and-slow-data --project=chromium --reporter=list
Running 4 tests using 4 workers
  ✓  2 [chromium] › …/dashboard.spec.ts:15:3 › slow dashboard › stat cards load their values @smoke (223ms)
  ✓  4 [chromium] › …/dashboard.spec.ts:24:3 › slow dashboard › the sales report replaces its spinner (3.5s)
  ✓  1 [chromium] › …/dashboard.spec.ts:44:3 › slow dashboard › the status badge turns Ready (4.5s)
  ✓  3 [chromium] › …/dashboard.spec.ts:51:3 › slow dashboard › the status endpoint reports ready (5.1s)
  4 passed (5.9s)
```

`--repeat-each=5` (run on 2026-12-12 with `--project=chromium --reporter=line`, fresh Orderly): `20 passed (11.4s)`.

## Deliberate failure

None.

## VERIFY

- Resolved: `expect.poll(fn, { message, timeout, intervals })` with a 5 second default timeout, and per-assertion
  `timeout` on web-first assertions (research/01-playwright-docs.md, Assertions). `--repeat-each` is on the
  command-line page.
- Resolved: the timings are the app's defaults: `ORDERLY_REPORT_DELAY_MS` 3000 and `ORDERLY_REPORT_READY_MS` 4000
  (app/README.md), so the 10 second timeouts leave room. Names from the running app: region "Sales report",
  progressbar "Loading sales report", table "Sales by category", group "Customers" in region "Key numbers".
  The total row "$13,234.19" comes from a run with `ORDERLY_SEED_DATE=2026-01-15`.
- Open, NOT DONE (unblocked 2026-12-13): the WebSocket part (`page.routeWebSocket`, the live order feed). Orderly
  now has it: page `/playground/live` "Live orders", socket `/api/live/orders` (app/server/src/live.ts). 21.8's
  `routeWebSocket` tests show the pattern; this dashboard spec does not use it yet.
