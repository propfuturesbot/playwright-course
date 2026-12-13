# 14.5 `test.step`: make the report read like the scenario

- **Type:** demo
- **Code:** `order-steps.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Placing an Orderly order in named steps: "pick the customer" (with a `subtitle`), "add products" (with `params`),
a step turned off with `test.step.skip`, and "submit", which returns the new order number to the test. A small
helper, `openNewOrder`, wraps its work in a step with `box: true`, so the report shows one line for it and an
error inside it points at the helper's call site. Then a planned failure inside "add products" shows how the
failure title names the step instead of only a line number.

## Commands on camera

```sh
npx playwright test order-steps.spec.ts
npx playwright test order-steps.spec.ts --trace on
npx playwright show-report
```

Real result of the first command on 2026-12-12: `1 passed (1.1s)`, order number `ORD-1041` (the first new order of
a fresh workspace). The step tree of that run, printed by a throwaway reporter (not part of the lesson; actions
and assertions left out):

```text
TEST place an order for a customer -> passed
  [hook] Before Hooks
    [fixture] Fixture "browser"
    [fixture] Fixture "context"
    [fixture] Fixture "page"
    [fixture] Fixture "request"
  [test.step] open a new order
  [test.step] pick the customer
  [test.step] add products
  [test.step] add gift wrap annotations=[{"type":"skip", ...}]
  [test.step] submit
  [hook] After Hooks
```

TODO(recording): the HTML report and trace viewer step trees, with the subtitle and params shown.

## Deliberate failure

"Fail inside step two". Edit `order-steps.spec.ts` (do not commit it), then run
`npx playwright test order-steps.spec.ts`:

- old text: `      '$858.00',`
- new text: `      '$859.00',`

Real output on 2026-12-12 (paths shortened):

```text
  ✘  1 [chromium] › …/order-steps.spec.ts:16:1 › place an order for a customer (5.2s)

  1) [chromium] › …/order-steps.spec.ts:16:1 › place an order for a customer › add products

    Error: expect(locator).toHaveText(expected) failed

    Locator:  getByTestId('order-total')
    Expected: "$859.00"
    Received: "$858.00"
    Timeout:  5000ms
```

The step tree of that run marked `[test.step] add products  ERROR`, and "submit" never ran.

## VERIFY

- Resolved (outline VERIFY): `box`. The `test.step` doc comment in Playwright 1.66.0 has a "Boxing" section: "An
  error inside a boxed step points to the step call site"; class-test page: "Whether to box the step in the
  report. Defaults to `false`." (read 2026-12-12).
- Resolved (outline VERIFY): return values. "The method returns the value returned by the step callback."
  (doc comment and class-test page); the real run returned `ORD-1041`.
- Resolved: `test.step(title, body, { subtitle, params })` and `test.step.skip` (release notes 1.63, research/01
  line 94); class-test page: subtitle "Step subtitle that complements the title, for example the target of the
  step"; params "Arbitrary serializable parameters describing the step"; `test.step.skip` "Mark a test step as
  "skip" to temporarily disable its execution". The real run shows the skipped step with a `skip` annotation.
- Resolved: page facts from the running app: combobox "Customer" (type to search) with option "Avery Abbot",
  combobox "Product", buttons "Increase" and "Place order", checkbox "Gift wrap", the `<dialog>` "Place order?"
  with its own "Place order" button, the detail heading "Order ORD-1041".
- Open: how the HTML report and trace viewer draw `subtitle` and `params` was not looked at. TODO(recording).
