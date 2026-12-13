# 33.11 Custom matchers: `expect.extend` and `mergeExpects`

- **Type:** demo
- **Code:** `api-matchers.ts`, `ui-matchers.ts`, `expect.ts`, `matchers.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Two domain matchers in two modules, merged once. `toBeValidationError(field)` checks an Orderly API response for a
422 with `error.code` `validation_error` and a message on that field. `toShowOrderStatus(status)` checks the status
cell of an orders table row, and retries because it waits on a web-first `toHaveText` inside. Both return `pass`,
`message` and `name`, read `this.isNot` so `.not` works, and build their message with `this.utils`. `expect.ts`
combines them with `mergeExpects` and is the only `expect` the spec imports.

## Commands on camera

```sh
npx playwright test course/lessons/33-11-custom-matchers-expect-extend-and-mergeexpects --project=chromium
```

Real result on 2026-12-12: `2 passed (1.4s)` ("a bad email is a validation error", "an order row shows its
status").

## Deliberate failure

Edit `matchers.spec.ts` (do not commit it), then run it with `-g "order row"`:

- old text: `  await expect(row).not.toShowOrderStatus('Paid');`
- new text: `  await expect(row).toShowOrderStatus('Paid');`

Real output on 2026-12-12, on a temporary copy, after 5.2 s (the matcher waits the default 5 s, like a web-first
assertion):

```text
    Error: expect(received).toShowOrderStatus(expected)

    Expected: "Paid"
    Received: "Draft"

      28 |   const row = page.getByRole('row').filter({ has: number });
      29 |   await expect(row).toShowOrderStatus('Draft');
    > 30 |   await expect(row).toShowOrderStatus('Paid');
         |                     ^
```

## VERIFY

- Resolved: `baseExpect.extend({ async toHaveAmount(locator, expected, options) { ... } })` returning `{ message,
  pass, name, expected, actual }`, with `this.isNot`, `this.utils.matcherHint`, `this.utils.printExpected` and
  `this.utils.printReceived`; `mergeExpects` from `@playwright/test` (research/01, Assertions, from
  https://playwright.dev/docs/test-assertions).
- Resolved: the 422 shape `{ error: { code: 'validation_error', message, fields } }` (`app/server/CONTRACT-NOTES.md`);
  the orders table columns Order (row header), Customer, Status, Priority, Due, Total (`app/web/src/pages/Orders.tsx`);
  `ORD-1001` is a draft in every seeded workspace (`app/server/src/seed.ts`).
- Open: the status cell is picked with `getByRole('cell').nth(1)`, a column position, because the badge has no role
  or test id. If the app gains a test id for it, use that.
