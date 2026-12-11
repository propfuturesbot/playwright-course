# 7.8 Lists and tables: the Orderly customers table

- **Type:** demo
- **Code:** `customers-table.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Four tests on the customers table: a search and one `toHaveText([...])` over all name cells; a sort on "Created"
followed by `nth(1)`, which is legitimate here because "the second oldest customer" is the requirement; two chained
filters (`Gold`, then `Canada`) and one `locator.all()` loop that checks every row's status cell; and one row's
checkbox and menu, scoped by the row.

## Commands on camera

```sh
npx playwright test customers-table.spec.ts
npx playwright test customers-table.spec.ts --ui
```

Real result on 2026-12-10: `4 passed`.

## Deliberate failure

None.

## VERIFY

- Resolved: data from the API and the running app on 2026-12-10 (default workspace): searching "Abbot" gives Avery,
  Carmen, Elliot, Glenn and Imani Abbot; sorted by Created ascending the second row is Blake Birch (`cus_002`);
  with `?status=active` page 1 has one Gold customer in Canada, Blake Holloway; "Avery Ellery" is on page 1. The
  column header button "Created" sets `aria-sort` on its header cell.
- Resolved: `toHaveCount`, `toHaveText` with an array, chained `.filter().filter()`, `nth()`, and `locator.all()`
  ("does not wait for elements to match the locator, and instead immediately returns whatever is present in the
  page", API reference) are from the locators guide and the Locator API page.
- Resolved: ticking a row checkbox only selects it in the browser (the bulk bar shows "1 selected"); no data changes,
  so the demo account is used.
- Open: the outline mentions pagination; the spec does not page. The "Next" button and "Page 1 of 6" exist if the
  lecture wants a line on them.
