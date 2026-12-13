# 33.8 Fixtures as the wiring: `mergeTests`

- **Type:** demo
- **Code:** `fixtures/workspace.ts`, `fixtures/pages.ts`, `fixtures/api.ts`, `fixtures/flows.ts`, `fixtures/index.ts`, `orders.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Pages, API clients and flows become fixtures in three small modules, each built on one shared base
(`fixtures/workspace.ts`: a fresh workspace per test and a page signed in as its admin). `fixtures/index.ts` combines
them with `mergeTests` and re-exports `test` and `expect`, so a spec imports one file and asks for what it needs by
name: `{ api, customersPage }` or `{ placeOrder, page }`. No `new CustomersPage(page)` in tests. Fixtures are lazy,
so a test that does not ask for `placeOrder` never builds it; UI Mode shows only the requested fixtures.

## Commands on camera

```sh
npx playwright test orders.spec.ts
npx playwright test orders.spec.ts --ui
```

Real result on 2026-12-12 (through `course/tools/verify-lesson.py`, chromium, fresh Orderly):

```text
Running 2 tests using 2 workers

  ✓  2 [chromium] › …/orders.spec.ts:21:1 › an order for a new customer (651ms)
  ✓  1 [chromium] › …/orders.spec.ts:3:1 › a customer made by API shows in the table (992ms)

  2 passed (1.8s)
```

The `--ui` run needs a person at the window; TODO(recording).

## Deliberate failure

None.

## VERIFY

- Resolved: `mergeTests()` from `@playwright/test`, `test.extend<T>()`, overriding the built-in `page` fixture, and
  "non-auto fixtures are lazy" are on https://playwright.dev/docs/test-fixtures (research/01, Fixtures).
- Resolved: all three modules extend the same base, as in the docs' merge example, so `users` and the signed-in
  `page` exist once in the merged test.
- Resolved: page, component, flow and client files are copies of 33.2, 33.4, 33.5, 33.6 and 33.7.
- Open: the UML and Mermaid diagrams, and UI Mode's fixture steps, at recording time.
