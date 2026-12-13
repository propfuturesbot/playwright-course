# 32.2 The layers and the one rule of each

- **Type:** concept
- **Code:** `new-customer-order.spec.ts`, `fixtures.ts`, `flows/new-customer-order.ts`, `pages/new-order-page.ts`, `api/orderly-api.ts`, `data/customer-builder.ts`
- **Playwright:** 1.66.0

Added 2026-12-13 (owner rule: every lecture shows real code and a real run).

## What it demonstrates

"Create an order for a new customer" split across the layers, one rule written at the top of each file. The test
(`new-customer-order.spec.ts`) alone asserts: the order status reads "Status: Placed" and the new customer's name
links from the order. The fixture (`fixtures.ts`) makes a fresh workspace, signs the page in and hands the test an
`api` object by name. The flow (`flows/new-customer-order.ts`) gets the app into the state, a placed order for
a brand-new customer, and checks nothing. The page object (`pages/new-order-page.ts`) holds locators, assigned in
the constructor, and single user actions. The API client (`api/orderly-api.ts`) talks to the server and returns
data. The data builder (`data/customer-builder.ts`) builds fresh values, never a literal in the test.

## Commands on camera

```sh
npx playwright test course/lessons/32-02-the-layers-and-the-one-rule-of-each --project=chromium --workers=1
```

Real result on 2026-12-13 (macOS, Orderly on a private port with the same seed, one worker, chromium):

```text
Running 1 test using 1 worker

  ✓  1 [chromium] › …/new-customer-order.spec.ts:5:1 › an order for a new customer is placed (547ms)

  1 passed (860ms)
```

## Deliberate failure

None.

## VERIFY

- Resolved: the order page shows `Status: ` (visually hidden) and the status badge inside
  `data-testid="order-status"`, and its URL is `/orders/ord_<digits>` (`app/web/src/pages/OrderForm.tsx`).
- Resolved: `POST /api/customers` answers the new customer with its `id` and `name`.
- Open: config and env, custom matchers and utilities have no file here; 33.1 and 33.11 build them.
