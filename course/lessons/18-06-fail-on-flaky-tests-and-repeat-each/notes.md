# 18.6 `--fail-on-flaky-tests` and `--repeat-each`

- **Type:** demo
- **Code:** `courier.flaky.ts`, `flaky.config.ts`
- **Playwright:** 1.66.0

## What it demonstrates

A truly flaky test and the commands around it; the code never changes. On `/playground/waiting` the courier
message appears after a random 1 to 4 seconds (Orderly's one random value) and the test allows 2.5 seconds.
`--repeat-each=20` reproduces it and gives the baseline (how many of 20 fail). `--last-failed` reruns only what
failed last time. On CI, `--fail-on-flaky-tests` (or `failOnFlakyTests: !!process.env.CI` in the config) makes a
run with a flaky test exit with an error even though every test passed in the end. The test lives in a
`.flaky.ts` file with its own config so the course's main suite never runs it.

## Commands on camera

```sh
npx playwright test -c course/lessons/18-06-fail-on-flaky-tests-and-repeat-each/flaky.config.ts --repeat-each=20 --reporter=dot
npx playwright test -c course/lessons/18-06-fail-on-flaky-tests-and-repeat-each/flaky.config.ts --last-failed
npx playwright test -c course/lessons/18-06-fail-on-flaky-tests-and-repeat-each/flaky.config.ts --repeat-each=5 --retries=2 --fail-on-flaky-tests
```

Real results on 2026-12-12 (paths shortened; the counts are random and will differ):

- `--repeat-each=20`: `Running 20 tests using 9 workers`, dots `····FFFFF···FF···FFF`, `10 failed`, `10 passed
  (8.4s)`, exit code 1. Each failure: `Expected: visible`, `Timeout: 2500ms`, `Error: element(s) not found`.
  The baseline: 10 of 20.
- `--last-failed`: `Running 1 test using 1 worker`, `✓  1 courier.flaky.ts:7:1 › the courier arrives (1.9s)`,
  `1 passed (3.1s)` (one test, because the failures were repeats of the same test).
- `--fail-on-flaky-tests` run:

  ```text
  Running 5 tests using 5 workers

    ✓  5 courier.flaky.ts:7:1 › the courier arrives (2.0s)
    ...
    ✘  4 courier.flaky.ts:7:1 › the courier arrives (2.7s)
    ✓  6 courier.flaky.ts:7:1 › the courier arrives (retry #1) (1.4s)
  ...
    1 flaky
      courier.flaky.ts:7:1 › the courier arrives
    4 passed (5.1s)
  ```

  Exit code 1, although nothing failed for good.

This folder has no `*.spec.ts`, so `course/tools/verify-lesson.py` has nothing to run here; the runs above were
made under the port-4100 lock with the lesson config. TODO(recording): the same three commands on camera.

## Deliberate failure

The flaky test is the planned failure; nothing to edit.

## VERIFY

- Resolved (`npx playwright test --help`, 1.66.0): `--repeat-each <N>` "Run each test N times",
  `--fail-on-flaky-tests` "Fail if any test is flagged as flaky", `--last-failed` "Only re-run the failures",
  `--retries`. `failOnFlakyTests` is a TestConfig property (1.66 typings: "Whether to exit with an error if any
  tests are marked as flaky. Useful on CI.", usage `failOnFlakyTests: !!process.env.CI`). research/01 test-cli
  lists the same flags; `--last-failed` reads `<outputDir>/.last-run.json`.
- Resolved: Orderly's waiting page: "The courier has arrived" after `1000 + Math.random() * 3000` ms
  (app/web/src/pages/playground/Waiting.tsx).
- Open: the outline names "the flaky Orderly toast test". Orderly has no naturally flaky toast (measured: the
  order toast checks passed or failed 20 of 20, never in between), so this lesson uses the courier, the app's
  one random timing. 18.4 keeps the toast (with a planted delay).
- Open: `--last-failed` needs the previous run's `test-results/.last-run.json`; record it right after the failing
  repeat run.
