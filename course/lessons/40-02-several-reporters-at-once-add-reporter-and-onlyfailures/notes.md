# 40.2 Several reporters at once, `--add-reporter`, and `onlyFailures`

- **Type:** demo
- **Code:** `reporters.config.ts`, `only-failures.config.ts`, `results.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

A reporter array (`failures` for the terminal, `html` for people). `--reporter=dot` on the command line replaces
the whole list, so no HTML report is written; `--add-reporter=json` adds one and keeps the HTML report.
`only-failures.config.ts` is the same run with `onlyFailures: true` on the html reporter, written to
`failures-report`, and the two report folders are compared by size.

## Commands on camera

From the repository root, with `D=course/lessons/40-02-several-reporters-at-once-add-reporter-and-onlyfailures`
(`REPORTER_DEMO=1` adds the failing and the flaky test):

```sh
REPORTER_DEMO=1 npx playwright test -c $D/reporters.config.ts
REPORTER_DEMO=1 npx playwright test -c $D/reporters.config.ts --reporter=dot
REPORTER_DEMO=1 PLAYWRIGHT_JSON_OUTPUT_FILE=results.json npx playwright test -c $D/reporters.config.ts --add-reporter=json
REPORTER_DEMO=1 npx playwright test -c $D/only-failures.config.ts
cd $D && du -sh playwright-report failures-report
```

Real results on 2026-12-12, after deleting the lesson's `playwright-report` before each check. Every run ends
`1 failed`, `1 flaky`, `3 passed`, exit 1 (the demo failure).

- Configured (`failures` + `html`): the failures as they happen, `Passed on retry #1`, the summary, and
  `playwright-report/` is written.
- `--reporter=dot`: `···×F×±`, and `ls playwright-report` answers "No such file or directory": the command line
  replaced both configured reporters.
- `--add-reporter=json`: the `failures` output again, `playwright-report/` is written, and `results.json` (22,334
  bytes) is written too. Its path is relative to the working directory (it landed in the repository root).
- `du -sh`: `524K playwright-report`, `520K failures-report`. On this small run the report is mostly the viewer
  itself, so `onlyFailures` saves little; the saving grows with the number of passing tests (and with traces).

With the repo config: `python3 course/tools/verify-lesson.py <folder>`: `VERIFY PASS` on 2026-12-12 (2 skipped, 3 passed (1.8s), chromium).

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

- Resolved: `--add-reporter <reporter>` "Reporter to add on top of the configured reporters" and `--reporter`
  "Reporter to use, comma-separated" (`npx playwright test --help`, 1.66.0); the docs say passing `--reporter`
  replaces the configured list (research "Command line"). The real `--reporter=dot` run wrote no HTML report.
- Resolved: `onlyFailures` on `html`, `json`, `junit` keeps tests with unexpected outcomes, flaky and interrupted
  ones (1.65 release notes; research "Reporters"); the installed 1.66.0 types list `onlyFailures` on all three.
- Resolved: `PLAYWRIGHT_JSON_OUTPUT_FILE` is the json reporter's documented variable.
- Open: the size comparison should be filmed on a bigger run (for example the whole course suite) to make the point;
  measure it on recording day, the numbers above are from this five-test lesson.
- Generated folders (`playwright-report/`, `failures-report/`, `results.json`) are not committed.
