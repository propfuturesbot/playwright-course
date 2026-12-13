# 38.4 A flaky-test policy: `--fail-on-flaky-tests`, quarantine tags, conditional retries

- **Type:** demo
- **Code:** `policy.config.ts`, `courier.flaky.ts`, `courier.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

A written-down policy for tests that pass only on retry. `policy.config.ts` retries any failure once and a crashed
browser or worker up to three times (conditional retries, new in 1.66), records a trace on the first retry, and sets
`failOnFlakyTests: !!process.env.CI`. A known flaky test carries the `@quarantine` tag and an `issue` annotation;
the `gate` project leaves it out with `grepInvert`, the `nightly` project still runs it. The flaky test is real, not
staged: Orderly's waiting page shows "The courier has arrived" after a random 1 to 4 seconds and the quarantined
test allows only 2.5. `courier.spec.ts` is the fixed version that leaves quarantine: it waits with the default
5-second assertion timeout, longer than the page can take.

## Commands on camera

```sh
npx playwright test -c course/lessons/38-04-a-flaky-test-policy-fail-on-flaky-tests-quarantine-tags-conditional-retries/policy.config.ts --project=gate
npx playwright test -c course/lessons/38-04-a-flaky-test-policy-fail-on-flaky-tests-quarantine-tags-conditional-retries/policy.config.ts --project=nightly --grep @quarantine --repeat-each=6
npx playwright test -c course/lessons/38-04-a-flaky-test-policy-fail-on-flaky-tests-quarantine-tags-conditional-retries/policy.config.ts --project=nightly --grep @quarantine --repeat-each=6 --fail-on-flaky-tests
npx playwright show-report
```

Real results on 2026-12-12 (macOS, fresh Orderly each run). The outcome of the quarantined test is random by
nature; these are the runs that happened.

`--project=gate` (the quarantined test is not run), exit 0:

```text
Running 1 test using 1 worker
  ✓  1 [gate] › …/courier.spec.ts:6:1 › the courier arrives (2.4s)
  1 passed (3.1s)
```

`--project=nightly --grep @quarantine --repeat-each=6`: three passed on the first try, three failed twice (first
run and the one retry), exit 1:

```text
Running 6 tests using 6 workers
  ✓  6 [nightly] › …/courier.flaky.ts:6:1 › the courier arrives @quarantine (1.5s)
  ✘  5 [nightly] › …/courier.flaky.ts:6:1 › the courier arrives @quarantine (2.7s)
  ✘  8 [nightly] › …/courier.flaky.ts:6:1 › the courier arrives @quarantine (retry #1) (2.7s)
    Error: expect(locator).toBeVisible() failed
    Locator: getByText('The courier has arrived')
    Expected: visible
    Timeout: 2500ms
  3 failed
  3 passed (7.0s)
```

Same command with `--fail-on-flaky-tests`: two copies failed first and passed on the retry, so they are flaky, and
the run fails (exit 1) even though only one copy failed for good:

```text
  ✘  4 [nightly] › …/courier.flaky.ts:6:1 › the courier arrives @quarantine (2.6s)
  ✓  8 [nightly] › …/courier.flaky.ts:6:1 › the courier arrives @quarantine (retry #1) (1.5s)
  1 failed
  2 flaky
  3 passed (6.4s)
```

`verify-lesson.py` on 2026-12-12 (the fixed `courier.spec.ts` under the repo config): `1 passed (2.7s)`, then `VERIFY PASS`.

`show-report` waits for a person: not run here. TODO(recording): the "flaky" label and the `issue` annotation in
the HTML report.

## Deliberate failure

None. The flaky test is a committed file of its own (`courier.flaky.ts`), run only by `policy.config.ts`.

## VERIFY

- Resolved: passed, flaky and failed are defined on https://playwright.dev/docs/test-retries ("flaky": failed first,
  passed on retry). The runs above show all three labels.
- Resolved: `--fail-on-flaky-tests` ("Fail if any test is flagged as flaky") and `--retries`, `--repeat-each`,
  `--grep`, `--project` are in the real `npx playwright test --help` of 1.66.0; `failOnFlakyTests` is a TestConfig
  property (research/01 and the 1.66.0 type definitions, example `failOnFlakyTests: !!process.env.CI`).
- Resolved (outline VERIFY, 1.66): conditional retries. The 1.66.0 type definitions document `retries` as
  `number | Array<{ count: number; condition?: RegExp }>`, with exactly this example:
  `[{ count: 1 }, { count: 3, condition: /Target crashed|worker process exited unexpectedly/ }]`, "the largest
  `count` among the entries that apply". The real runs used it: an assertion failure got one retry. The crash rule
  was not triggered (no crash happened). `retryStrategy: 'deferred'` is in the same type file
  (`"immediate"|"deferred"|"isolated"`) but is not used here.
- Resolved: tags with `{ tag: '@quarantine' }`, annotations `{ type: 'issue', description }`, and project
  `grepInvert` (research/01 Annotations, Projects; lesson 14.3 and 14.4 use the same forms).
- Changed from the outline: the outline names "an Orderly toast test"; Orderly's only random timing is the courier
  on `/playground/waiting` (the app's own comment: "The only random value in the app"), so that is the real flaky
  test used. The issue link `tracker.example.test` is a placeholder tracker, as in lesson 14.4.
- Open: the workflow side (the gate step on pull requests, the nightly schedule with `--fail-on-flaky-tests` on the
  main branch) is taught in 36.8 and is not repeated as a file here.
