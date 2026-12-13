# 30.4 One test's life: fixtures, hooks, body, teardown

- **Type:** demo
- **Code:** `fixtures.ts`, `life.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

What runs, in which order, for one test. `fixtures.ts` has one worker-scoped fixture (`workspace`: a fresh Orderly
workspace per worker) and three test-scoped fixtures (`adminPage` signs the page in, `ordersPage` opens `/orders`,
`salesReport` is asked for by no test). Every fixture and hook prints a line when it starts and ends. The run shows:
the worker fixture first (because `beforeAll` asks for it), `beforeAll`, `beforeEach`, the test fixtures the test
asks for, the body, `afterEach`, then teardown in reverse (`ordersPage: end` before `adminPage: end`), `afterAll`,
and `workspace: end` only when the worker shuts down. `salesReport: start` never appears: a fixture no one asks for
never starts.

## Commands on camera

`python3 course/tools/verify-lesson.py` on the Mac, 2026-12-12: `2 passed` on chromium, then VERIFY PASS (checker and typecheck clean).

```sh
npx playwright test course/lessons/30-04-one-test-s-life-fixtures-hooks-body-teardown --project=chromium --workers=1
npx playwright test course/lessons/30-04-one-test-s-life-fixtures-hooks-body-teardown --project=chromium --ui
```

Real result of the first command on 2026-12-12 (with `--reporter=list`). Port 4100 on the build machine was held by
a recording session, so the run was made in the Linux image `mcr.microsoft.com/playwright:v1.66.0-noble` on a copy
of the repo with its own port 4100 (paths shortened):

```text
Running 2 tests using 1 worker

workspace: start
beforeAll (admin: admin.e971fdde@orderly.test)
beforeEach
adminPage: start
ordersPage: start
body: orders list
afterEach
ordersPage: end
adminPage: end
  ✓  1 [chromium] › life.spec.ts:19:1 › the orders list is shown (103ms)
beforeEach
adminPage: start
ordersPage: start
body: open an order
afterEach
ordersPage: end
adminPage: end
afterAll
  ✓  2 [chromium] › life.spec.ts:26:1 › an order opens from the list (186ms)
workspace: end

  2 passed (957ms)
```

Without `--workers=1` (the repo config has `fullyParallel: true`): `2 passed (895ms)`, each worker prints its own
`workspace: start` and `beforeAll`. The workspace email differs on every run. Lesson checker and `tsc --noEmit`:
no problem in this folder. UI mode was not opened here. TODO(recording): UI mode with the fixture and hook steps of
one test expanded.

## Deliberate failure

None.

## VERIFY

- Resolved: the order is taken from the real run above. Note for the script: `beforeEach` printed BEFORE
  `adminPage: start`, because this `beforeEach` asks for no fixture and fixtures are lazy (research/01 Fixtures:
  "non-auto fixtures are lazy"; worker fixtures torn down at worker shutdown). Say "the fixtures the test asks
  for are set up when it needs them", not "test fixtures always run before `beforeEach`".
- Resolved: `base.extend<TestFixtures, WorkerFixtures>`, `{ scope: 'worker' }` and the `use` callback are on the
  fixtures page (research/01 Fixtures); the course's 15.5 lesson uses the same form.
- Resolved: what the test timeout covers (test function, fixture setups, `beforeEach`) is in research/01
  Timeouts; this lecture only reads it from https://playwright.dev/docs/test-timeouts on screen.
- Open: the UML sequence diagram must follow the logged lines above, not the outline's order.
