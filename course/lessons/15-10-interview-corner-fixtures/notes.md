# 15.10 Interview corner: Fixtures

- **Type:** interview
- **Code:** `fixture-scopes.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

One small spec that answers the interview questions with a real log. It defines three fixtures with
`base.extend`: `shop`, worker-scoped (one fresh Orderly workspace per worker, shared by that worker's tests),
`customersPage`, test-scoped (a fresh page signed in as the shop's admin on `/customers`, handed to the test with
`use`), and `log`, automatic (runs for every test although no test asks for it). Each fixture prints a line before
and after `use`, so the terminal shows the order: the automatic fixture first, the worker fixture once, the test
fixture around every test body, and the worker teardown only at the end.

Answers it supports: a fixture is setup, `use`, teardown in one function, and `use` hands the value to the test
and waits while it runs. Test scope: a fresh signed-in page per test. Worker scope: an expensive account or
workspace made once per worker. Automatic: logging or diagnostics for every test. Sharing a signed-in page object
across fifty spec files: put the fixture in one module and import `test` from it in every file (15.3, 15.9).

## Commands on camera

```sh
npx playwright test course/lessons/15-10-interview-corner-fixtures --project=chromium --workers=1
```

Real result on 2026-12-13 (macOS, the shared Orderly on port 4100, a fresh workspace per worker):

```text
Running 2 tests using 1 worker

log: start "the customers table opens"
shop: setup (once per worker)
customersPage: setup
test: body
customersPage: teardown
log: end "the customers table opens"
  ✓  1 [chromium] › …/fixture-scopes.spec.ts:49:1 › the customers table opens (110ms)
log: start "the header names my shop"
customersPage: setup
test: body
customersPage: teardown
log: end "the header names my shop"
  ✓  2 [chromium] › …/fixture-scopes.spec.ts:56:1 › the header names my shop (97ms)
shop: teardown (once per worker)

  2 passed (620ms)
```

## Deliberate failure

None.

## VERIFY

- Resolved: custom fixtures with `base.extend` and `use`; worker-scoped fixtures with the tuple syntax,
  `{ scope: 'worker' }`, types in the second generic and `workerInfo.workerIndex`; automatic fixtures with
  `{ auto: true }`; execution order (dependencies first, test-scoped torn down after each test, worker-scoped at
  worker shutdown, non-auto fixtures are lazy): https://playwright.dev/docs/test-fixtures (research/01, Fixtures).
- Resolved: the real log above: the automatic `log` fixture is set up before the worker fixture `shop`, `shop` is
  set up once and torn down after the last test, `customersPage` is set up and torn down around each test body.
- Resolved: Orderly API from 15.5: `POST /api/test/workspaces` with a `name`, `DELETE /api/test/workspace` with
  the admin's token; the header shows the workspace name under the test id `workspace-name`.
- Open: nothing.
