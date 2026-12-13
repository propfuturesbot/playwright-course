# 34.1 From feature to scenarios to tests: customers

- **Type:** demo
- **Code:** `customers.spec.ts`, `customers-table.ts`, `customer-form.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Starting from the customers feature, not from the page. The scenario list below is written first; each line that is
automated at the UI level becomes one test in `customers.spec.ts`, named for the behaviour. The tests use two small
components kept in this folder: `CustomersTable` (search, sort, rows, selection, row actions) and `CustomerForm`.
Every test gets a fresh workspace from the test API and signs in through the API, so the tests are independent.

Scenario list (level in brackets):

1. An admin creates a customer and lands on its page with "Customer saved". [UI]
2. Search finds customers by name, email or company. [UI; the matching rules in detail: API, 34.6]
3. Clicking a column header sorts; a second click reverses it. [UI]
4. An admin edits a customer from the row's actions menu. [UI]
5. Selecting customers and confirming Delete removes them. [UI]
6. A badly formed email is refused on the field before saving. [UI]
7. A duplicate email is refused (409). [API, 34.6]
8. A customer with open orders is skipped by bulk delete. [API, not automated yet]
9. A viewer cannot delete. [UI and API, 34.5]

## Commands on camera

```sh
npx playwright test customers.spec.ts --reporter=list
```

Real result on 2026-12-13 (from the repo root with the repo config, chromium, Orderly on :4100, `…` is the lesson
path):

```text
Running 6 tests using 6 workers

  ✓  1 [chromium] › …/customers.spec.ts:108:3 › customers › a bad email shows an error on the field (332ms)
  ✓  4 [chromium] › …/customers.spec.ts:15:3 › customers › an admin creates a customer @smoke (423ms)
  ✓  2 [chromium] › …/customers.spec.ts:64:3 › customers › an admin edits a company name (458ms)
  ✓  3 [chromium] › …/customers.spec.ts:48:3 › customers › sorting by name twice sorts descending (474ms)
  ✓  6 [chromium] › …/customers.spec.ts:35:3 › customers › search finds customers by company @smoke (1.1s)
  ✓  5 [chromium] › …/customers.spec.ts:80:3 › customers › bulk delete removes the selected customers (1.2s)

  6 passed (1.7s)
```

Sorting fix (2026-12-13): the table opens sorted by Name ascending, so two clicks on Name end ascending. The old test
(two Name clicks, no wait) passed at full speed only because the second click landed before React re-rendered and
read the stale order; under the recording's slowMo 500 it failed every time. Now the test sorts by Company first,
and `CustomersTable.sortBy` waits until the clicked header's `aria-sort` changes before returning, so each click
reads the new state (no sleeps). Passes 30/30 with `--repeat-each 5` and with the worker's slowMo 500 record config.

## Deliberate failure

None.

## VERIFY

- Resolved (outline VERIFY, scenario details against the built app): names come from an accessibility snapshot of
  the running Orderly on 2026-12-12: searchbox "Search customers", table "Customers", column header buttons "Name",
  "Company", "Status", "Created" with `aria-sort` on the `th`, checkboxes "Select <name>", buttons
  "Actions for <name>" opening menu items "Edit" and "Delete", region "Bulk actions" with "Delete", dialog
  "Delete 2 customers?", toasts in status "Notifications" ("Customer saved", "2 customers deleted"), the row count
  text "Showing 1 to 4 of 4 customers", the form fields Name, Email, Company and the error text
  "Enter a valid email address." (app/web/src/pages/CustomerForm.tsx), linked with `aria-describedby`.
- Resolved: seed facts from app/server/CONTRACT-NOTES.md and app/server/src/seed.ts: four customers work at
  "Lanternworks" (one is Farah Birch); "Jonas Lowry" is last by name; Avery Ingram (`cus_021`) and Avery Garrow
  (`cus_031`) have no orders, so they can be deleted.
- Resolved: `toHaveAccessibleDescription()` and `toHaveAttribute()` are on the assertions page
  (research/01-playwright-docs.md, Assertions). The `{ tag: '@smoke' }` details object is on the annotations page;
  the tags are used in 34.8.
- Open: the Chrome DevTools Elements capture of the table and the Mermaid scenario diagram are recording work.
