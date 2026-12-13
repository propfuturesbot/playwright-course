# 42.1 What test observability is for

- **Type:** demo
- **Code:** `history.spec.ts`, `nightly-suite.ts`, `nightly.config.ts`
- **Playwright:** 1.66.0

## What it demonstrates

A report describes one run; a stored history answers questions across runs. `nightly-suite.ts` is a two-test
API suite against Orderly. `history.spec.ts` runs it ten times as ten "nights" (child processes with
`nightly.config.ts`, JSON reporter, `NIGHT=1..10`), keeping every JSON report. On night 7 the order-list test
sends Orderly's fault switch header `x-orderly-fail: 503`, standing in for an intermittent failure, so the real API
answers 503 that night only. The last report alone says 2 passed, 0 failed; the history over ten reports says the
order list test failed 1 of 10 nights, on night 7. That stored, queryable history is what a test-observability
product keeps for you; this is the do-it-yourself version from JSON files.

## Commands on camera

```sh
npx playwright test course/lessons/42-01-what-test-observability-is-for
```

Real result on 2026-12-13 (macOS, Orderly with a fresh in-memory database):

```text
Running 1 test using 1 worker
night 10 report: 2 passed, 0 failed
the health check answers: failed 0 of 10 nights
the order list answers: failed 1 of 10 nights (night 7)
  ✓  1 [chromium] › …/history.spec.ts:13:1 › ten nightly runs: one report vs the history (6.8s)
  1 passed (7.0s)
```

## Deliberate failure

None in the outer test; the inner night-7 failure is planted by the fault switch on purpose.

## VERIFY

- Resolved: the JSON reporter writes to `PLAYWRIGHT_JSON_OUTPUT_NAME`; `stats.expected` / `stats.unexpected` and
  each spec's `ok` are read from it (https://playwright.dev/docs/test-reporters).
- Resolved: Orderly's `x-orderly-fail` header (`app/server/src/app.ts`), on when the test API is on.
- Resolved: `nightly-suite.ts` is not matched by the repo config's `**/course/lessons/**/*.spec.ts`, so the normal
  run does not run it on its own.
- Open: the Datadog test runs view with stored nightly runs (42.2 onwards) for the screen part.
