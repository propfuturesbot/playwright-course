# 41.3 Steps, labels and attachments

- **Type:** demo
- **Code:** `create-order.spec.ts`, `allure.config.ts`, `allurerc.mjs`
- **Playwright:** 1.66.0

## What it demonstrates

"place an order" uses the runtime API from `allure-js-commons`: `allure.owner('Orders team')`, `allure.tags('orders',
'smoke')`, `allure.severity('critical')`, four business steps with `allure.step`, and the downloaded invoice
attached inside its step with `allure.attachmentPath(..., { contentType: 'application/pdf' })`. The reporter option
`detail: false` hides the automatic hook and fixture steps.

"orders list opens" uses no Allure API: the owner as a label in the title (`@allure.label.owner:Orders_team`),
Playwright's own `test.step` and `test.info().attach`. Both show up in Allure (the outline's VERIFY question).

## Commands on camera

From the repository root, with `L=course/lessons/41-03-steps-labels-and-attachments`:

```sh
npx playwright test -c $L/allure.config.ts
cd $L && npx allure generate allure-results
npx allure open --port 9330 $L/allure-report
```

Real results on 2026-12-13: `2 passed`. The "place an order" page shows owner `Orders team`, tags `orders` and
`smoke`, severity `critical`, the steps "Sign in as an admin", "Fill in the order form", "Place the order",
"Download the invoice", and under the last one the attachment `invoice-ORD-1041.pdf` (application/pdf, 1.2 KiB).
The "orders list opens" page shows the step "Open the orders list" and the `orders page` screenshot (image/png).
Its owner label appears twice (`Orders_team Orders_team`) and the title text also becomes a tag
`allure.label.owner:Orders_team`, because Playwright reads the `@...` word in the title as a tag.

Recorded by `course/video/captures/41-03/capture.spec.ts` (the docs' metadata, steps and attachments parts,
Orderly's order form, then both test pages).

## Deliberate failure

None.

## VERIFY

- Resolved: runtime API calls and the label-in-title form from https://allurereport.org/docs/playwright/ (read
  2026-12-13). The docs also say Playwright's `test.step()` and `TestInfo.attach()` are supported; the run above
  confirms both.
- Resolved: `detail: false` hides hook steps (the `detail` option in `allure-playwright` 3.16.0).
