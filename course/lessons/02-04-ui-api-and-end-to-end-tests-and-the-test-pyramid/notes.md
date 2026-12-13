# 2.4 UI, API and end-to-end tests, and the test pyramid

- **Type:** demo
- **Code:** `three-levels.spec.ts`
- **Playwright:** 1.66.0

Added 2026-12-13 (owner rule: every lecture shows real code and a real run).

## What it demonstrates

One Orderly feature, the quantity on an order, tested at three levels side by side, each on a fresh workspace.
API: `POST /api/orders` for customer `cus_001` and product `prd_001` (Notebook A5, $4.50) with quantity 0 is
`422` with `{ 'lines.0.quantity': 'Quantity must be at least 1.' }`; with quantity 1 it is `201` and the saved
order's line has quantity 1. UI: on `/orders/new`, choose "Notebook A5 ($4.50)" on Line 1 and press Increase:
the quantity shows 2 and the subtotal $9.00. End to end: sign in through the login form, place the same order
(customer Avery Abbot, two notebooks, confirm "Place order?"), read the order number from the heading, open the
invoice in its new tab, and check the invoice title carries the same number and the total is $9.00.

## Commands on camera

```sh
npx playwright test course/lessons/02-04-ui-api-and-end-to-end-tests-and-the-test-pyramid --project=chromium --workers=1
```

Real result on 2026-12-13 (macOS, Orderly on port 4100, paths shortened):

```text
Running 3 tests using 1 worker
quantity 0: 422 { 'lines.0.quantity': 'Quantity must be at least 1.' }
quantity 1: 201 ORD-1041
  ✓  1 [chromium] › …/three-levels.spec.ts:8:1 › API: the service rejects quantity 0 (44ms)
  ✓  2 [chromium] › …/three-levels.spec.ts:32:1 › UI: plus makes it two notebooks (176ms)
invoice for ORD-1041
  ✓  3 [chromium] › …/three-levels.spec.ts:50:1 › E2E: sign in, place an order, open its invoice (447ms)
  3 passed (1.4s)
```

Each workspace numbers its own orders, so both tests print ORD-1041. The durations show the cost rising from the
API test to the end-to-end test; the film's narration does not quote them.

## Deliberate failure

None.

## VERIFY

- Resolved: quantity rule 1 to 999 (OpenAPI `OrderCreate`, `minimum: 1`, `maximum: 999`); products and prices
  from `GET /api/products`; invoice tab title `Invoice <number> · Orderly` (lesson 11-01).
- Resolved: API testing guide https://playwright.dev/docs/api-testing; pyramid source
  https://martinfowler.com/bliki/TestPyramid.html (film).
- Open: nothing.
