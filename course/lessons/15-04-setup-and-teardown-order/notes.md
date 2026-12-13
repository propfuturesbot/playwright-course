# 15.4 Setup and teardown order

- **Type:** demo
- **Code:** `fixtures.ts`, `order.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Three chained Orderly fixtures, each logging its setup and its teardown: `workspace` (a fresh seeded workspace),
`customer` (needs `workspace`: creates "Noa Quill" through the API) and `customersPage` (needs `customer`: signs in
and opens the customers table searched for that name), plus a `beforeEach` hook. Reading the log top to bottom
gives the rules: dependencies are set up first and torn down last (socks before shoes, shoes off before socks),
and a fixture nobody asks for never runs: the second test asks only for `customer`, so `customersPage` is not
created at all.

## Commands on camera

```sh
npx playwright test order.spec.ts --workers=1
```

Real result on 2026-12-12:

```text
Running 2 tests using 1 worker

beforeEach
workspace: setup
customer: setup
customersPage: setup
test: body
customersPage: teardown
customer: teardown
workspace: teardown
  ✓  1 [chromium] › …/order.spec.ts:7:1 › the new customer is in the table (195ms)
beforeEach
workspace: setup
customer: setup
test: body
customer: teardown
workspace: teardown
  ✓  2 [chromium] › …/order.spec.ts:19:1 › the customer exists in the API (38ms)

  2 passed (1.6s)
```

The `beforeEach` here asks for no fixtures, so it runs before the test's own fixtures are set up. A hook that
asks for a fixture (for example `async ({ page }) => ...`) gets that fixture set up before the hook runs.

## Deliberate failure

None.

## VERIFY

- Resolved: fixtures depend on each other by naming them in their first argument, and are lazy (on demand);
  execution order on the Fixtures page (test-fixtures, research/01 lines 354-365). The real log above matches
  the rules: setup in dependency order, teardown in reverse, unused fixture never created.
- Resolved: API facts: `POST /api/test/workspaces` returns users with a ready `token`; `POST /api/customers`
  (201) needs `name` and `email`, a fresh workspace's next id is `cus_061`; `DELETE /api/customers/:id` and
  `DELETE /api/test/workspace` (app/README.md, CONTRACT-NOTES). Bearer token and cookie are interchangeable.
- Resolved: page facts: table "Customers" with row headers holding the names; the customers page reads its
  search from the URL (`params.get('q')` in `app/web/src/pages/Customers.tsx`), so `/customers?q=Noa Quill` shows
  exactly that one row, as the real run confirmed.
- Open: worker-scoped fixtures in the order (outline question 3) come in 15.5.
