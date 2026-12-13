# 15.3 Your first custom fixture and the `use` callback

- **Type:** demo
- **Code:** `fixtures.ts`, `customers.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

A `customersPage` fixture made with `base.extend`: before `await use(...)` it signs in and opens Orderly's
customers table (setup); `use` hands the value to the test and waits there while the test runs; after `use` it
deletes every customer the test created (teardown). The spec imports `test` and `expect` from `./fixtures`, not
from the package, so every test in the file can ask for `customersPage`. A log line in each of the three phases
proves the order: setup, test body, teardown, for every test.

## Commands on camera

```sh
npx playwright test customers.spec.ts --workers=1
```

Real result on 2026-12-12:

```text
Running 2 tests using 1 worker

fixture: setup
test: body
fixture: teardown
  ✓  1 [chromium] › …/customers.spec.ts:4:1 › add a customer (246ms)
fixture: setup
test: body
fixture: teardown
  ✓  2 [chromium] › …/customers.spec.ts:18:1 › the table is ready (102ms)

  2 passed (1.1s)
```

A check run with an extra log line in the teardown (not committed) printed `deleted cus_061`: the customer the
first test created is removed again, so the shared demo workspace stays at its seed.

## Deliberate failure

None.

## VERIFY

- Resolved: `base.extend<MyFixtures>({ todoPage: async ({ page }, use) => { ...; await use(todoPage); ...teardown } })`;
  re-export `expect` (test-fixtures, research/01 line 354).
- Resolved: page facts from the running app: link "New customer", textboxes "Name" and "Email", button "Save",
  toast "Customer saved", table "Customers". API: `GET /api/customers?q=` searches name, email and company;
  `DELETE /api/customers/:id` answers 200 `{ "ok": true }` for an admin (CONTRACT-NOTES).
- Resolved: `page.request` shares the page's cookies and the configured `baseURL`, so the teardown calls the API
  as the signed-in admin.
- Open (recording): Orderly /customers in the browser during the run.
