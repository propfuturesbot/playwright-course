# 42.3 Flaky-test features that support Playwright

- **Type:** demo
- **Code:** `flaky.yml`, `flaky.config.ts`, `order-toast.spec.ts`, `.github/workflows/lesson-42-3-datadog-flaky.yml`
- **Playwright:** 1.66.0

Written 2026-12-13 now that a Datadog account exists. Not yet run on GitHub: the run needs the secret below.

## What it demonstrates

A new Orderly toast test that fails sometimes, run with dd-trace in agentless mode so Datadog's Playwright features
act on it: Early Flake Detection (new tests retried up to 10 times) and Auto Test Retries
(`DD_CIVISIBILITY_FLAKY_RETRY_ENABLED`, `DD_CIVISIBILITY_FLAKY_RETRY_COUNT`). Playwright's own retries are `0` in
`flaky.config.ts`: one owner for retries. `screenshot: 'only-on-failure'` gives dd-trace failure screenshots to
upload. The flakiness is planted and said out loud: `FLAKY_TOAST` (the workflow input `flaky_chance`, default
`0.5`) is the chance that Orderly answers 6 s late (`orderly.delay`). Unset, as in the normal CI run, it is 0 and the
test always passes.

`flaky.yml` and `.github/workflows/lesson-42-3-datadog-flaky.yml` are identical; only `workflow_dispatch`.

## Setup (owner, once)

- Secret `DD_API_KEY`, variable `DD_SITE` if not on US1 (as 42.2).
- In Datadog: Software Delivery > Test Optimization > Settings, for service `orderly-e2e`: turn on Early Flake
  Detection and Auto Test Retries (they are remote settings; the env vars can only switch retries off or change the
  count).
- Run 42.2 first so Datadog knows the existing tests; the toast test is then "new" on its first run.

## Commands on camera

```sh
gh workflow run lesson-42-3-datadog-flaky.yml -f flaky_chance=0.5
# locally, planted delay on every attempt (fails) and off (passes)
FLAKY_TOAST=1 npx playwright test -c course/lessons/42-03-flaky-test-features-that-support-playwright/flaky.config.ts
npx playwright test -c course/lessons/42-03-flaky-test-features-that-support-playwright/flaky.config.ts
```

Real result on 2026-12-13, GitHub run 49123698094 (`flaky_chance=0.5`, job failed, 1 m 24 s). Datadog's Early
Flake Detection turned the one new test into 11 attempts:

```text
Running 11 tests using 2 workers
  ✘   1 [chromium] › .../order-toast.spec.ts:18:1 › the new order toast (18.1s)
  ✓   2 [chromium] › .../order-toast.spec.ts:18:1 › the new order toast (802ms)
  ✓   3 [chromium] › .../order-toast.spec.ts:18:1 › the new order toast (821ms)
  ✓   4 [chromium] › .../order-toast.spec.ts:18:1 › the new order toast (679ms)
  -   5 … 11 (skipped)
    Error: expect(locator).toHaveText(expected) failed
    Expected: "Order ORD-1041 placed"
    Received: ""
    attachment #1: screenshot (image/png)
  1 failed
  7 skipped
  3 passed (33.0s)
```

What it shows: the first attempt hit the planted delay and failed; Datadog added retries (3 ran, all passed, the
other 7 were skipped), which makes the test flaky in Datadog's eyes. Why only 3 of the 10 retries ran is not yet checked in the docs; the guess is a
duration-based rule (this attempt took 18 s). Check it before narrating. The job still ends red:
Playwright counts the failed first attempt. That is the honest answer to "who owns retries". Quarantining the test
in Flaky Test Management is what would stop it failing the job, and that is the next thing to try on camera.

Local runs without Datadog on 2026-12-13: `FLAKY_TOAST=1`: `1 failed` (`expect(locator).toHaveText(expected)
failed`, screenshot `test-failed-1.png` written); unset: `1 passed (611ms)`.

## Deliberate failure

The planted delay above (`FLAKY_TOAST`), committed on purpose because it is off by default.

## VERIFY

- Resolved: env var names and defaults from https://docs.datadoghq.com/tests/flaky_tests/auto_test_retries/ and
  screenshot behaviour from https://docs.datadoghq.com/tests/setup/javascript/ (read 2026-12-13): unset
  `DD_TEST_FAILURE_SCREENSHOTS_ENABLED` uploads the screenshots Playwright takes; needs dd-trace 6.21.0+ (6.28.0 used).
- Resolved (run 49123698094): with Early Flake Detection, a failed first attempt followed by passing retries still
  ends the job red (exit code 1).
- Open: quarantine the test in Flaky Test Management and re-run; check whether the job then goes green.
- Open (outline): quarantine, disable and attempt-to-fix are documented for JavaScript, not Playwright by name: try
  each on this test in Flaky Test Management before showing it.
