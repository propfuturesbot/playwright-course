# 40.4 Writing a custom reporter with the Reporter API

- **Type:** demo
- **Code:** `summary-reporter.ts`, `summary.config.ts`, `results.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

A reporter class that implements `Reporter`: `onBegin` counts the tests, `onTestEnd` keeps the latest `TestResult`
of each `TestCase` (a retry overwrites it), and `onEnd` uses `test.outcome()` to count passed, failed, flaky and
skipped, then prints each flaky test and each failure's first error line with its tags and annotations. It is added
to the config by file path next to `dot` and `html`.

## Commands on camera

From the repository root, with `C=course/lessons/40-04-writing-a-custom-reporter-with-the-reporter-api/summary.config.ts`:

```sh
REPORTER_DEMO=1 npx playwright test -c $C
npx playwright test -c $C
```

Real results on 2026-12-12. With the demo tests (the `dot` output and the error bodies are cut):

```text
Running 5 tests using 1 worker
Orderly suite: 5 tests starting
···×F×±
  1 failed
  1 flaky
  3 passed (13.3s)

Orderly summary: failed
passed 3, failed 1, flaky 1, skipped 0
FAILED open orders count [@dashboard] issue: ORD-482
       Error: expect(locator).toContainText(expected) failed
FLAKY  tasks due count
```

Without them: `···°°`, `2 skipped`, `3 passed (2.1s)`, then `Orderly summary: passed` /
`passed 3, failed 0, flaky 0, skipped 2`, exit 0.
With the repo config: `python3 course/tools/verify-lesson.py <folder>`: `VERIFY PASS` on 2026-12-12 (2 skipped, 3 passed (1.8s), chromium).

## Deliberate failure

The demo failure is built in (`REPORTER_DEMO=1`, see above). A real bug found while writing it: the first version
printed `last.error?.message` as it was, and the summary line read
`       Error: [2mexpect([22m[31mlocator[39m...` because Playwright's error messages carry terminal colour codes.
`stripVTControlCharacters` from `node:util` removes them (the output above is the fixed version).

## VERIFY

- Resolved against the installed 1.66.0 types (`@playwright/test/reporter`, `testReporter.d.ts`):
  `onBegin?(config: FullConfig, suite: Suite): void`, `onTestEnd?(test: TestCase, result: TestResult): void`,
  `onEnd?(result: FullResult): Promise<...> | void`, `TestCase.outcome(): "skipped"|"expected"|"unexpected"|"flaky"`,
  `TestCase.tags`, `TestCase.annotations`, `TestResult.error`, `Suite.allTests()`. The Reporter class page lists
  the same methods (research "Test Reporter").
- Resolved: `onTestEnd` is called once per attempt; the map keeps the last one, and `outcome()` decides with all
  attempts (the flaky test is counted once, as flaky).
- Resolved: a custom reporter is added by path, `['./summary-reporter.ts']`, relative to the config file.
- Open: the UML class diagram for the video is drawn from `summary-reporter.ts`.
