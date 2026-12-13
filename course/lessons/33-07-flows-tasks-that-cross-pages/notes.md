# 33.7 Flows: tasks that cross pages

- **Type:** demo
- **Code:** `flows/place-order-flow.ts`, `pages/new-customer-page.ts`, `pages/new-order-page.ts`, `place-order.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

A flow gets the app into a state across several pages and asserts nothing about the thing under test.
`PlaceOrderFlow.forNewCustomer()` creates a customer on `/customers/new`, then places an order for that customer on
`/orders/new`, all inside one `test.step('Place an order for a new customer')`, so the report shows it as one named
step. It waits for each page (`page.waitForURL`, the modal component's own wait) and returns the new order's id; the
test does the checking. `placeOrderByApi()` reaches the same state through the API client from 33.2, which is the
faster way when the UI journey itself is not what the test is about.

## Commands on camera

```sh
npx playwright test place-order.spec.ts --headed
npx playwright show-report
```

Real result on 2026-12-12 (through `course/tools/verify-lesson.py`, chromium, fresh Orderly, headless):

```text
Running 2 tests using 2 workers

  ✓  1 [chromium] › …/place-order.spec.ts:34:1 › the same state, through the API (173ms)
  ✓  2 [chromium] › …/place-order.spec.ts:18:1 › an order for a new customer, through the UI (668ms)

  2 passed (1.4s)
```

The headed run and the report's named step are captured at recording time; TODO(recording).

## Deliberate failure

None.

## VERIFY

- Resolved: `test.step()` returns the value of its body (Test API page, `test.step`), which is how the flow hands
  the order id back.
- Resolved, from the running app: the new customer form is the form "Customer" (Save leads to
  `/customers/cus_061`); the order form's customer field is the combobox "Customer" whose options are named by the
  customer; "Product" is a select whose values are product ids (`prd_001`); "Place order" opens the dialog
  "Place order?"; saving goes to `/orders/ord_041` with the heading "Order ORD-1041" and the status badge
  (`data-testid="order-status"`, text "Status: Placed").
- Resolved: `POST /api/orders` with `status: "placed"` creates a placed order (`app/server/CONTRACT-NOTES.md`).
- Resolved: `components/form.ts`, `components/modal.ts` and `api/api-client.ts` are the same files as in 33.4, 33.5
  and 33.2 (copied, so this lesson runs on its own).
- Open: the UML sequence diagram is drawn from the flow file at recording time.
