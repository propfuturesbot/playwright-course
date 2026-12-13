# 34.2 Orders: forms, dates and a multi-page flow

- **Type:** demo
- **Code:** `orders.spec.ts`, `order-flow.ts`, `customer-builder.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Setup through the API, only the order steps in the UI. `CustomerBuilder` creates the customer with
`page.request`, which shares the page's session cookie. `OrderFlow` drives the order form: the async customer
autocomplete, a product line with the Increase button, the custom calendar ("Open calendar", dialog "Choose date",
day buttons named like "Sunday, January 18, 2026") and the "Place order?" confirmation dialog, each in a
`test.step` so the report reads like the scenario. `page.clock.setFixedTime()` pins the browser's "today" to the
seed day, so "Due in 3 days" is the same on every run. The second test runs in the time zone
`Pacific/Kiritimati` (already January 16 there) and shows the label still counts days in UTC.

## Commands on camera

```sh
npx playwright test orders.spec.ts --reporter=list
npx playwright show-report
```

Real result on 2026-12-12 (`python3 course/tools/verify-lesson.py`, chromium, fresh Orderly, `…` is the lesson
path), then `VERIFY PASS`:

```text
$ npx playwright test course/lessons/34-02-orders-forms-dates-and-a-multi-page-flow --project=chromium --reporter=list
Running 2 tests using 2 workers
  ✓  2 [chromium] › …/orders.spec.ts:49:5 › orders › far east of UTC › the due label still counts UTC days (643ms)
  ✓  1 [chromium] › …/orders.spec.ts:17:3 › orders › a manager places an order due in 3 days @smoke (696ms)
  2 passed (1.4s)
```

The `show-report` runs were not made here: the trace and the report are opened and shown by a person. TODO(recording).

## Deliberate failure

None.

## VERIFY

- Resolved: `page.clock.setFixedTime(date)` ("fixes Date.now() / new Date() while timers keep running; the
  recommended approach") and `timezoneId` ("affects the browser only") in research/01-playwright-docs.md (Clock,
  Emulation). `test.step` returns the body's value (`Promise<T>` in the 1.66.0 type definitions).
- Resolved: the due label is computed in the browser from `Date.now()` in UTC days (app/web/src/lib/format.ts
  `dueLabel`, `daysUntil`), and its `title` is the absolute date "Jan 18, 2026". The calendar opens on the
  browser's today, also from `Date.now()`, so the fixed clock decides the month shown.
- Resolved: names from the running app: combobox "Customer" with options named by the customer, group "Line 1"
  with combobox "Product" (options like "Task chair ($189.00)") and button "Increase", test id `order-total`,
  heading "Order ORD-1041" after placing. A manager may create customers and orders (CONTRACT-NOTES.md, Auth).
- Open: the UML sequence diagram and the calendar capture are recording work.
