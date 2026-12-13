# 29.1 Seed by API, assert in the UI

- **Type:** demo
- **Code:** `seed-fixtures.ts`, `seeded.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

`seed-fixtures.ts` is a fixture that does the stage crew's work through the API: a fresh workspace, a customer
created with `request.post('/api/customers')`, a placed order for that customer, and a signed-in browser. After
`use` it tidies up: the order is cancelled and the customer deleted. `seeded.spec.ts` only does what users see:
search the customers table for the seeded name and assert its row and the count text, and find the seeded order's
row on the orders page. No form is filled.

## Commands on camera

```sh
npx playwright test seeded.spec.ts
npx playwright test seeded.spec.ts --ui
```

Real result on 2026-12-12, `python3 course/tools/verify-lesson.py` (chromium, fresh Orderly): `2 passed (1.8s)`, VERIFY PASS.
TODO(recording): UI mode timeline with the API steps and UI steps.

## Deliberate failure

None.

## VERIFY

- Resolved: https://playwright.dev/docs/api-testing via research/01: `APIRequestContext` to "prepare server
  state" and "validate post-conditions"; https://playwright.dev/docs/test-fixtures via research/01: a fixture with
  `use`, code after `use` is teardown.
- Resolved: Orderly's `POST /api/orders` body `{ customerId, lines: [{ productId, quantity }], status }`,
  `POST /api/orders/:id/status` with `{ status: "cancelled", reason }`, and deleting a customer whose only orders
  are cancelled (app/server/CONTRACT-NOTES.md, real run).
- Resolved: names from accessibility snapshots of `/customers` and `/orders` (2026-12-12): searchbox "Search
  customers", table "Customers" with one row per customer named by its cells, the "Showing 1 to 1 of 1" text, and
  the orders table row starting with the order number.
