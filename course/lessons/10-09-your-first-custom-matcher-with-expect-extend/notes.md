# 10.9 Your first custom matcher with `expect.extend`

- **Type:** demo
- **Code:** `amount-expect.ts`, `order-total.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

A small custom matcher, `toHaveAmount`, built like the docs example: `amount-expect.ts` imports the base `expect`
as `baseExpect`, extends it, and re-exports `test`. The matcher takes an amount in cents (as Orderly's API stores
money), formats it the way the page shows it (`25800` becomes `$258.00`), and checks the locator with a web-first
`toHaveText`, so it retries. It returns `message`, `pass`, `name`, `expected` and `actual`, and supports `.not`
through `this.isNot`. `order-total.spec.ts` imports `test` and `expect` from `./amount-expect` and checks the
totals of two orders.

## Commands on camera

```sh
npx playwright test order-total.spec.ts
```

Real result on 2026-12-10: `2 passed`.

## Deliberate failure

Edit `order-total.spec.ts` (do not commit it), then run `npx playwright test order-total.spec.ts -g "shows its
total"`:

- old text: `toHaveAmount(25800);`
- new text: `toHaveAmount(25900);`

Real output on 2026-12-10, on a temporary copy (`…` is the copy's path), after 5.1 s:

```text
    Error: expect(received).toHaveAmount(expected)

    Locator: getByTestId('order-total')
    Expected: "$259.00"
    Received: "$258.00"

      13 |
      14 |   const total = page.getByTestId('order-total');
    > 15 |   await expect(total).toHaveAmount(25900);
         |                       ^
      16 |   await expect(total).not.toHaveAmount(0);
```

And the `.not` side: old text `not.toHaveAmount(0);`, new text `not.toHaveAmount(25800);`. Real output:

```text
    Error: expect(received).not.toHaveAmount(expected)

    Locator: getByTestId('order-total')
    Expected: not "$258.00"
    Received: "$258.00"
```

## VERIFY

- Resolved: the matcher shape follows the "Add custom matchers using expect.extend" example on the assertions page
  (re-read on 2026-12-10): `baseExpect.extend`, `this.isNot`, `this.utils.matcherHint`, `printExpected`,
  `printReceived`, the returned `{ message, pass, name, expected, actual }`, and `e.matcherResult` from the inner
  assertion's error. Two changes from the docs example, both for this repository's lint (no `any`): the caught
  error is read through a typed cast, and the matcher checks text with `toHaveText` because Orderly has no
  `data-amount` attribute.
- Resolved: test ids `order-total` and `order-subtotal` exist on `/orders/:id` (`app/web/TESTIDS.md`); `ord_022`
  shows `$258.00`, `ord_024` shows subtotal `$497.25` and total `$447.53` (real run).
- Open: typing a custom matcher for other files, `mergeExpects` and packaging are left for the framework part, as
  the outline says.
