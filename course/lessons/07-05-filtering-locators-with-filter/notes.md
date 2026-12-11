# 7.5 Filtering locators with `filter`

- **Type:** demo
- **Code:** `filter.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

On the customers table (first page, sorted by name): `filter({ has })` keeps the data rows (they have a row header,
the header row does not), then `hasText`, `hasNotText` and `hasNot` narrow them, each checked with `toHaveCount`.
The second test uses `filter({ visible: false })` on the Playground's hidden duplicate "Apply coupon" button.

## Commands on camera

```sh
npx playwright test filter.spec.ts
npx playwright test filter.spec.ts --ui
```

Real result on 2026-12-10: `2 passed`.

## Deliberate failure

The documented mistake: the inner `has` locator is matched relative to the outer one. Edit `filter.spec.ts`
(do not commit it):

- old text: `    has: page.getByRole('rowheader'),`
- new text: `    has: table.getByRole('rowheader'),`

`table.getByRole('rowheader')` looks for a table inside each row, so nothing matches. Real output on 2026-12-10,
run on a temporary copy:

```text
    Error: expect(locator).toHaveCount(expected) failed

    Locator:  getByRole('table', { name: 'Customers' }).getByRole('row').filter({ has: getByRole('table', { name: 'Customers' }).getByRole('rowheader') })
    Expected: 10
    Received: 0
    Timeout:  5000ms

    Call log:
      - Expect "toHaveCount" getByRole('table', { name: 'Customers' }).getByRole('row').filter({ has: getByRole('table', { name: 'Customers' }).getByRole('rowheader') }) with timeout 5000ms
      - waiting for getByRole('table', { name: 'Customers' }).getByRole('row').filter({ has: getByRole('table', { name: 'Customers' }).getByRole('rowheader') })
        14 × locator resolved to 0 elements
           - unexpected value "0"
```

## VERIFY

- Resolved: data from the running app (default workspace, 2026-12-10): page 1 has 10 rows; "Avery Abbot" works at
  "Bluefern Supply"; two rows are Gold (Blake Draper, Blake Holloway) and these are the only two that are not
  Standard. The table is named "Customers" by its caption.
- Resolved: `hasText`, `hasNotText`, `has`, `hasNot`, `visible` are the documented `locator.filter()` options;
  `visible` was added in 1.51 (API reference). The "relative to the outer locator" rule is from the locators guide.
- Resolved: `getByText('Apply coupon')` without `exact` matched 3 elements in a real run (the description paragraph
  contains the words too), so the spec uses `exact: true`.
- Open: the outline's "rows without a status" does not exist: every Orderly customer has a status. `hasNotText`
  uses the tier instead.
