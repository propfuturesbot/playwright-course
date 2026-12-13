# 37.6 Measuring: the Speedboard and the `perfetto` reporter

- **Type:** demo
- **Code:** `speed.config.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Two ways to see where the time goes. The HTML report (configured in `speed.config.ts`) has a Speedboard tab
that sorts tests by duration; on the Orderly suite the dashboard test, which waits about 3 seconds for the
sales report on purpose, is the slowest by far. `--add-reporter=perfetto` adds the `perfetto` reporter on top
of the config's `list` and `html` reporters (where `--reporter` would replace them) and writes a Trace Event
Format file with one lane per worker, each test a slice with its hooks, fixtures and steps inside, which opens
in the Perfetto UI.

## Commands on camera

From the lesson folder:

```sh
cd course/lessons/37-06-measuring-the-speedboard-and-the-perfetto-reporter
PLAYWRIGHT_PERFETTO_OUTPUT_DIR=test-results npx playwright test -c speed.config.ts --add-reporter=perfetto
npx playwright show-report playwright-report
```

Real result on 2026-12-12: `1 skipped`, `10 passed (4.6s)`, exit 0, and `test-results/perfetto.json`
(29,589 bytes) in the lesson folder. Reading the file of the same kind of run with a short script: 9 lanes
named "Worker 0" to "Worker 8" (`thread_name` metadata), and the longest slices:

```text
lane 7  3919 ms  the sales report finishes loading
lane 7  3360 ms  Expect "toBeVisible" getByRole('table', { name: 'Sales by category' })
lane 4  1412 ms  search finds one customer
lane 2   682 ms  next page moves to page 2
```

The HTML report written by the same run contains the Speedboard tab (found in `playwright-report/index.html`).
Opening the report and the Perfetto UI needs a person at the browser: TODO(recording).

Why the environment variable: without it, a run started from inside the repo wrote `perfetto.json` into the
repository root's `test-results/` (seen on 2026-12-12), which other runs clean out. In a normal project with
one config at the root, plain `--add-reporter=perfetto` gives the docs' default `test-results/perfetto.json`.

## Deliberate failure

None.

## VERIFY

- Resolved: `perfetto` reporter: Trace Event Format JSON for the Perfetto UI or `chrome://tracing`, a lane
  per worker, tests as slices with hooks, fixtures and steps nested; default `test-results/perfetto.json`;
  env `PLAYWRIGHT_PERFETTO_OUTPUT_DIR` (https://playwright.dev/docs/test-reporters fetched 2026-12-12,
  research/01 Reporters; added in 1.63 per research/01 section 2).
- Resolved: `--add-reporter <reporter>` "Reporter to add on top of the configured reporters" in
  `npx playwright test --help` on 1.66.0; `--reporter` replaces (research/01 section 7 item 13).
- Resolved: Speedboard tab (tests sorted by slowness) is from the 1.57 release notes and its Timeline for
  merged reports from 1.58 (research/01 section 2); the test-reporters page does not mention it.
- Open: the Speedboard tab and its Timeline on the merged report from 37.4, and `perfetto.json` opened in the
  Perfetto UI (ui.perfetto.dev), at recording.
- Open: the outline's "long fixture setup repeated in every worker" is not in this suite (it has no worker
  fixture); show the dashboard test instead, or point at a lecture whose suite has one.

## Recording (2026-12-13)

`course/video/captures/37-06/capture.spec.ts` runs the command above from the lesson folder, opens the report's
Speedboard (the stopwatch button, title "Speedboard") with the sales report test on top, then loads the real
`perfetto.json` into https://ui.perfetto.dev (Open trace file) and scrolls to the lane with the long sales-report slice.
The number of lanes depends on the machine's cores.
