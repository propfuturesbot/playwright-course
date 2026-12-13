# 45.6 Keeping test management in sync without depending on it

- **Type:** demo
- **Code:** `sync-reporter.ts`, `sync.config.ts`, `orders.spec.ts`
- **Playwright:** 1.66.0

Added 2026-12-13 (owner rule: every lecture shows real code and a real run).

## What it demonstrates

The test-management tool is down and the build stays green. The tests carry only light metadata: a case ID in the
title (`C101`, `C102`), a tag and an `issue` annotation; they call nothing. `sync.config.ts` has three reporters:
`list`, `junit` (the hand-off file, `test-results/junit.xml`) and `sync-reporter.ts`, which collects each test's case
ID and status in `onTestEnd` and posts them after the run in `onEnd`. The upload is guarded (a token present and
the `main` branch, the same guard as 45.2's Jira reporter), has a 10-second timeout, and any error is printed as a
warning, never thrown: the run's result and exit code stay the tests' own. 45.2's real reporter follows the same
rule (`Jira not updated: ...`); with Jira up it filed KAN-4 (run 49123869788).

The run points `TM_URL` at `http://127.0.0.1:9`, where nothing listens: an outage stand-in. `TM_API_TOKEN` is a
dummy value that only opens the guard; no real tool or secret is involved.

## Commands on camera

From the repository root:

```sh
TM_URL=http://127.0.0.1:9 TM_API_TOKEN=not-a-secret GITHUB_REF_NAME=main npx playwright test -c course/lessons/45-06-keeping-test-management-in-sync-without-depending-on-it/sync.config.ts; echo "exit code $?"
```

Real result on 2026-12-13 (macOS, Orderly on port 4100):

```text
Running 2 tests using 1 worker

  ✓  1 …/orders.spec.ts:12:1 › C101 orders table lists the seeded orders @orders (156ms)
  ✓  2 …/orders.spec.ts:21:1 › C102 dashboard shows 16 open orders @orders (151ms)

  2 passed (644ms)
Test management not updated: TypeError: fetch failed
Results kept in test-results/junit.xml
exit code 0
```

`test-results/junit.xml` holds `tests="2"`, `failures="0"` and both test cases with their `C` IDs.
Without the variables: `2 passed`, then `Test management: skipped (no token or branch)`.

Recorded by `course/video/captures/45-06/capture.spec.ts` (the run above, then `junit.xml` in the browser).
With the repo config the spec passes on its own (`--project=chromium`): 2 passed.

## Deliberate failure

None: the outage is the point, and the run stays green.

## VERIFY

- Resolved: reporter `onEnd` errors are caught inside the reporter; the exit code above is 0.
- Resolved: `fetch` to a closed port rejects with `TypeError: fetch failed` (Node 22.23.5).
- Open: the weekly drift check (tests without case IDs, cases without tests) from the outline is described in the
  film, not coded here.
