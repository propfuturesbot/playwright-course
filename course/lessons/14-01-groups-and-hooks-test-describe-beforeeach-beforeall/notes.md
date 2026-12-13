# 14.1 Groups and hooks: `test.describe`, `beforeEach`, `beforeAll`

- **Type:** demo
- **Code:** `customers-hooks.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Three customers-table tests grouped in one `test.describe`, with the four hooks. `beforeAll` sets the table once:
it creates a fresh seeded Orderly workspace with an API context made from the worker-scoped `playwright` fixture
(a `beforeAll` hook gets worker fixtures only, so `request` and `page` are not available there). `beforeEach`
signs in and opens `/customers`; `afterEach` and `afterAll` log, and `afterAll` deletes the workspace. Every hook
prints one line, so the terminal shows the order. Then one test fails on purpose and the log proves that
`beforeAll` is not "once per file": the worker is thrown away and the next worker runs `beforeAll` again.

## Commands on camera

```sh
npx playwright test customers-hooks.spec.ts --workers=1
```

Real result on 2026-12-12 (chromium, repo config, fresh Orderly):

```text
Running 3 tests using 1 worker

beforeAll in worker 0
beforeEach: shows the first page
afterEach: shows the first page
  ✓  1 [chromium] › …/customers-hooks.spec.ts:42:3 › customers table › shows the first page (112ms)
beforeEach: search narrows the list
afterEach: search narrows the list
  ✓  2 [chromium] › …/customers-hooks.spec.ts:48:3 › customers table › search narrows the list (904ms)
beforeEach: sorts by name, A to Z
afterEach: sorts by name, A to Z
afterAll
  ✓  3 [chromium] › …/customers-hooks.spec.ts:56:3 › customers table › sorts by name, A to Z (121ms)

  3 passed (1.9s)
```

`--workers=1` keeps all three tests in one worker so the order reads top to bottom. Without it the repo config's
`fullyParallel: true` spreads the tests over several workers and each worker runs `beforeAll` once.

## Deliberate failure

"beforeAll runs again". Edit `customers-hooks.spec.ts` (do not commit it), then run the same command:

- old text: `      page.getByText('Showing 1 to 10 of 60 customers'),`
- new text: `      page.getByText('Showing 1 to 10 of 61 customers'),`

Real output on 2026-12-12 (paths shortened to `…`):

```text
Running 3 tests using 1 worker

beforeAll in worker 0
beforeEach: shows the first page
afterEach: shows the first page
afterAll
  ✘  1 [chromium] › …/customers-hooks.spec.ts:42:3 › customers table › shows the first page (5.1s)
beforeAll in worker 1
beforeEach: search narrows the list
afterEach: search narrows the list
  ✓  2 [chromium] › …/customers-hooks.spec.ts:48:3 › customers table › search narrows the list (908ms)
beforeEach: sorts by name, A to Z
afterEach: sorts by name, A to Z
afterAll
  ✓  3 [chromium] › …/customers-hooks.spec.ts:56:3 › customers table › sorts by name, A to Z (139ms)

    Error: expect(locator).toBeVisible() failed

    Locator: getByText('Showing 1 to 10 of 61 customers')
    Expected: visible
    Timeout: 5000ms
    Error: element(s) not found

  1 failed
  2 passed (7.2s)
```

Worker 0 ran `afterAll` and was shut down after the failure; worker 1 started with `beforeAll` again.

## VERIFY

- Resolved: hooks and `test.describe` (writing-tests, research/01 §writing-tests); "On any test failure Playwright
  discards the entire worker process ... `beforeAll` runs again in the new worker" (test-retries, research/01
  line 450). The real run above shows exactly that.
- Resolved: a `beforeAll` hook function gets "an object with worker fixtures" (`test.beforeAll` doc comment in
  Playwright 1.66.0 `types/test.d.ts`), so the hook uses the worker-scoped `playwright` fixture and
  `playwright.request.newContext()`; `workerInfo.workerIndex` is the second argument.
- Resolved: page facts from the running app: searchbox "Search customers", table "Customers", row headers with the
  customer names, the text "Showing 1 to 10 of 60 customers", first row "Avery Abbot"; "Avery" matches 6 customers.
- Resolved: the outline's `POST /api/test/reset` is replaced by creating a fresh workspace
  (`POST /api/test/workspaces`). Resetting the shared "Demo Company" workspace in a hook would wipe data that other
  tests in a full parallel run are using; a workspace of our own is the same "set the table once" idea, safely.
- Open: the order of hooks across nested `test.describe` blocks is not shown (outline VERIFY); read the
  `test.beforeEach` API page before scripting it.
- Open (recording): the HTML report's hook steps; the headed view of /customers.
