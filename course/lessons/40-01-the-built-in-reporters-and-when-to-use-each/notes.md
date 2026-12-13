# 40.1 The built-in reporters and when to use each

- **Type:** demo
- **Code:** `results.spec.ts`, `reporters.config.ts`
- **Playwright:** 1.66.0

## What it demonstrates

The same Orderly run printed by `list`, `line`, `dot`, `failures` and `html`. The config's reporter line is the
docs' idiom `process.env.CI ? 'dot' : 'list'`. With `REPORTER_DEMO=1` the spec adds one test that fails (expects 17
open orders, the seed has 16) and one that fails only on its first attempt (a stand-in for a flaky test), and the
config has `retries: 1`, so every reporter has a failure and a pass-on-retry to show. Without the variable those
two tests are skipped and the run is green.

## Commands on camera

`REPORTER_DEMO=1` adds the failing and the flaky test; `PLAYWRIGHT_HTML_OPEN=never` was set for the html run so it
did not wait on a browser. From the repository root, with `C=course/lessons/40-01-the-built-in-reporters-and-when-to-use-each/reporters.config.ts`:

```sh
REPORTER_DEMO=1 npx playwright test -c $C --reporter=list
REPORTER_DEMO=1 npx playwright test -c $C --reporter=line
REPORTER_DEMO=1 npx playwright test -c $C --reporter=dot
REPORTER_DEMO=1 npx playwright test -c $C --reporter=failures
REPORTER_DEMO=1 npx playwright test -c $C --reporter=html
npx playwright show-report
npx playwright test -c $C
```

Real results on 2026-12-12 (error bodies cut; every demo run ends `1 failed`, `1 flaky`, `3 passed (13.2s)`, exit 1):

- `list`: one line per attempt,
  `✘  4 … › open orders count (5.1s)`, `✘  5 … › open orders count (retry #1) (5.1s)`,
  `✘  6 … › tasks due count (113ms)`, `✓  7 … › tasks due count (retry #1) (175ms)`, then the errors.
- `line`: a counter that rewrites one line, `[1/5] …` to `[7/5] (retries) … › tasks due count (retry #1)`, with
  each failure printed as it happens.
- `dot`: `···×F×±` (three passes, a failed attempt that will be retried, the final failure, the flaky test's
  failed attempt, and `±` passed on retry), then the errors.
- `failures`: no progress lines at all; the failure of each attempt as it happens, then the summary.
- `html` alone: the terminal still showed the `[1/5]` line progress and the errors, and the report was written to
  `playwright-report` (open it with `show-report`; not opened here, TODO(recording)).
- Without `REPORTER_DEMO`: `2 skipped`, `3 passed (2.1s)`, exit 0.

`list` output, first lines:

```text
Running 5 tests using 1 worker

  ✓  1 course/lessons/40-01-the-built-in-reporters-and-when-to-use-each/results.spec.ts:14:1 › dashboard shows 60 customers (179ms)
  ✓  2 course/lessons/40-01-the-built-in-reporters-and-when-to-use-each/results.spec.ts:21:1 › orders table lists the seeded orders (150ms)
  ✓  3 course/lessons/40-01-the-built-in-reporters-and-when-to-use-each/results.spec.ts:28:1 › customers can be searched (934ms)
  ✘  4 course/lessons/40-01-the-built-in-reporters-and-when-to-use-each/results.spec.ts:36:1 › open orders count (5.1s)
  ✘  5 course/lessons/40-01-the-built-in-reporters-and-when-to-use-each/results.spec.ts:36:1 › open orders count (retry #1) (5.1s)
  ✘  6 course/lessons/40-01-the-built-in-reporters-and-when-to-use-each/results.spec.ts:45:1 › tasks due count (113ms)
  ✓  7 course/lessons/40-01-the-built-in-reporters-and-when-to-use-each/results.spec.ts:45:1 › tasks due count (retry #1) (175ms)
```

With the repo config: `python3 course/tools/verify-lesson.py <folder>`: `VERIFY PASS` on 2026-12-12 (2 skipped, 3 passed (1.9s), chromium).

## Deliberate failure

Built in, switched on with `REPORTER_DEMO=1` (never committed as failing): "open orders count" expects `17` and the
seed has 16. Real output on 2026-12-12:

```text
    Error: expect(locator).toContainText(expected) failed

    Locator: getByRole('group', { name: 'Open orders' })
    Expected substring: "17"
    Received string:    "Open orders16"
    Timeout: 5000ms
```

The flaky stand-in fails its first attempt with `Error: first attempt fails` / `Expected: 1` / `Received: 0`.

## VERIFY

- Resolved: reporter names and behaviour from https://playwright.dev/docs/test-reporters (research section
  "Reporters"): `list` default locally, `dot` default on CI (`process.env.CI ? 'dot' : 'list'`), `line`, the `dot`
  characters (`·` passed, `×` failed and will be retried, `F` failed, `±` passed on retry, `°` skipped), `failures`
  (1.65: "prints failures and successful retries as they occur, followed by a summary, no progress output"), and
  `html` opens on failure unless `open`/`PLAYWRIGHT_HTML_OPEN` says otherwise. The real runs agree.
- Resolved: `npx playwright test --help` on 1.66.0 lists the reporters `list`, `line`, `dot`, `failures`, `json`,
  `junit`, `null`, `github`, `html`, `blob`, `perfetto`, `coverage`. `coverage` is not in the research file: do not
  mention it without reading the docs.
- Resolved: `testInfo.retry` is the attempt number (0 first), which the flaky stand-in uses.
- Open: the `github` reporter output is only seen inside GitHub Actions (covered in 36.5).
