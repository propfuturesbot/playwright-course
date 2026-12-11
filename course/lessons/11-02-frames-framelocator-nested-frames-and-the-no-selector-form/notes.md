# 11.2 Frames: `frameLocator`, nested frames and the no-selector form

- **Type:** demo
- **Code:** `frames.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Working inside iframes on the Playground frames page. `page.frameLocator('iframe[title="Payment form"]')` enters
the payment frame; inside it the same `getByLabel` and `getByRole` locators work, with auto-waiting. After "Pay"
the frame says "Payment sent" and posts a message to the page around it, which shows "Payment accepted from Ada
Lane". Nested frames are reached by chaining `frameLocator` twice. Last, `page.frameLocator()` with no selector
(since 1.63) searches every frame on the page, including the frame that sits inside a custom element's open shadow
root.

## Commands on camera

```sh
npx playwright test frames.spec.ts
npx playwright test frames.spec.ts --ui
```

Real result of the first command on 2026-12-10: `3 passed`. The `--ui` run is interactive and was not run here.

## Deliberate failure

A page-level locator does not see inside a frame. Edit `frames.spec.ts` (do not commit it), then run
`npx playwright test frames.spec.ts -g "payment frame"`:

- old text: `  await payment.getByLabel('Name on card').fill('Ada Lane');`
- new text: `  await page.getByLabel('Name on card').fill('Ada Lane');`

Real output on 2026-12-10, on a temporary copy (`…` is the copy's path). There is no action timeout by default, so
the `fill` waited until the 30 s test timeout:

```text
    Test timeout of 30000ms exceeded.

    Error: locator.fill: Test timeout of 30000ms exceeded.
    Call log:
      - waiting for getByLabel('Name on card')


      13 |   const payment = page.frameLocator('iframe[title="Payment form"]');
      14 |
    > 15 |   await page.getByLabel('Name on card').fill('Ada Lane');
         |                                         ^
```

## VERIFY

- Resolved (outline VERIFY): the no-selector form is on the Page API page, read on 2026-12-10: `selector` is
  optional, "When not specified, locator is matched in any frame on the page", with the example
  `page.frameLocator().getByRole('button')`. The Frames guide does not mention it. A real run confirmed it also
  finds the frame inside the shadow root.
- Resolved: chaining `frameLocator.frameLocator(selector)` is on the FrameLocator API page. The selector form
  `page.frameLocator('.frame-class')` is the Frames guide's own; the iframes here have no role name in the
  accessibility tree, so their `title` attribute is used in a CSS attribute selector.
- Resolved: names from the running app: iframes titled "Payment form", "Outer frame", "Inner frame" and
  "Delivery note frame"; inside them textbox "Name on card", button "Pay", status "Payment sent", button "Confirm
  in inner frame", status "Confirmed 1 time", textbox "Delivery note", button "Save note", text "Saved note: ...".
- Open: the outline's cross-origin widget does not exist in the built app: every frame is served by Orderly
  itself from `/frames/*`. The cross-origin case is not shown.
- Open: interview question 3 (since 1.64, elements inside a hidden iframe count as hidden) is from the release
  notes only; it is not demonstrated, the app has no hidden iframe.
