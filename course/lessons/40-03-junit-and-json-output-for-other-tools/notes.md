# 40.3 JUnit and JSON: output for other tools

- **Type:** demo
- **Code:** `tools.config.ts`, `slowest.ts`, `results.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

One run on two projects (chromium and firefox) with `retries: 1` writes `test-results/junit.xml` and
`test-results/results.json`. `includeProjectInTestName: true` puts the project into each JUnit test name, so the same
test on two browsers can be told apart. `slowest.ts` reads the JSON report with the `JSONReport` types from
`@playwright/test/reporter` and prints the five slowest attempts.

## Commands on camera

From the repository root, with `D=course/lessons/40-03-junit-and-json-output-for-other-tools`:

```sh
REPORTER_DEMO=1 npx playwright test -c $D/tools.config.ts
cd $D && node slowest.ts
```

Real results on 2026-12-12: 10 tests (5 per project), `2 failed`, `2 flaky`, `6 passed (13.4s)`, exit 1 (the demo
failure). `test-results/junit.xml` has one `<testsuite>` per project, and every name carries its project:

```xml
<testsuite name="results.spec.ts" timestamp="2026-12-13T00:17:58.705Z" hostname="chromium" tests="5" failures="1" skipped="0" time="11.879" errors="0">
<testcase name="[chromium] dashboard shows 60 customers" classname="results.spec.ts" time="0.179">
<testcase name="[chromium] open orders count" classname="results.spec.ts" time="10.263">
<failure message="expect(locator).toContainText(expected) failed" type="expect.toContainText">
<testsuite name="results.spec.ts" timestamp="2026-12-13T00:17:58.705Z" hostname="chromium-hidpi" tests="5" failures="1" skipped="0" time="11.815" errors="0">
<testcase name="[chromium-hidpi] dashboard shows 60 customers" classname="results.spec.ts" time="0.182">
```

A retried test is ONE `<testcase>` (its time is both attempts, 10.263 s); the failure text lists `Retry #1`; the
flaky test is a passing testcase. `node slowest.ts` (Node 22.23 runs the TypeScript file directly):

```text
│ 0       │ '[chromium] open orders count (retry 1)'         │ 5142 │
│ 1       │ '[chromium-hidpi] open orders count (retry 1)'   │ 5141 │
│ 2       │ '[chromium-hidpi] open orders count (retry 0)'   │ 5123 │
│ 3       │ '[chromium] open orders count (retry 0)'         │ 5121 │
│ 4       │ '[chromium] customers can be searched (retry 0)' │ 940  │
```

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

- Resolved: junit options `outputFile`, `includeProjectInTestName` and json `outputFile` (research "Reporters";
  installed 1.66.0 types: `JUnitReporterOptions` has `outputFile`, `stripANSIControlSequences`,
  `includeProjectInTestName`, `includeRetries`, `omitTags`, `onlyFailures`, `addFileAttribute`, `fileRoot`).
- Open (outline VERIFY): `addFileAttribute` and `fileRoot` exist in the 1.66.0 types but are documented only in the
  1.66 GitHub release; `includeRetries` is only mentioned in passing in the research file. Re-read
  https://playwright.dev/docs/test-reporters for 1.66 before mentioning any of the three; the code uses none.
- Resolved: the JSON types `JSONReport`, `JSONReportSuite` come from `@playwright/test/reporter` (installed
  `testReporter.d.ts`: suites, specs, tests with `projectName`, results with `retry` and `duration`).
- Changed from the outline: the second project is `chromium-hidpi` (Desktop Chrome HiDPI), not Firefox. On this Mac
  the Firefox 1586 build failed to launch ("Could not find profile folder"), an environment problem, not a lesson
  one; on CI or in the Docker image Firefox can be used instead.
