# 33.4 Component objects 1: table and form

- **Type:** demo
- **Code:** `components/table.ts`, `components/form.ts`, `customers-components.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Two component objects that any back-office page can reuse. `TableComponent` takes the table's root locator (and
the pagination bar, which sits outside the table) and builds everything from it: `row(name)` filters rows by their
row header with `filter({ has })`, `cell(row, column)` finds a cell by the column's header text, `sortBy(column)`
clicks the header's sort button, `nextPage()` pages. `FormComponent` takes a form's root and fills fields by their
visible label; an inline validation error is the field's accessible description, so the test checks it with
`toHaveAccessibleDescription()`. The test uses both on Orderly's `/customers` table and `/customers/new` form.

## Commands on camera

```sh
npx playwright test customers-components.spec.ts
npx playwright test customers-components.spec.ts --ui
```

Real result of the first command on 2026-12-12 (through `course/tools/verify-lesson.py`, chromium, fresh Orderly):

```text
Running 2 tests using 2 workers

  ✓  1 [chromium] › …/customers-components.spec.ts:35:1 › the customer form: errors, then a save (317ms)
  ✓  2 [chromium] › …/customers-components.spec.ts:12:1 › the customers table: row, cell, sort, page (331ms)

  2 passed (1.1s)
```

The `--ui` run needs a person at the window; TODO(recording).

## Deliberate failure

None.

## VERIFY

- Resolved, from the running app and `app/web/src/pages/Customers.tsx`: the table is named "Customers" (a
  visually hidden caption), each row's name cell is a `th scope="row"` (role `rowheader`), sortable headers hold a
  button with the column label and carry `aria-sort`, the pager is the navigation "Pagination" with buttons
  "Previous" / "Next" and the text "Page 1 of 6" (60 seeded customers, 10 per page). The first row by name is
  "Avery Abbot", `avery.abbot@example.test`.
- Resolved, from `app/web/src/pages/CustomerForm.tsx`: the form is named "Customer"; fields "Name", "Email" and
  so on are labelled inputs; errors render under the field and are linked with `aria-describedby`; the client
  messages are "Name is required.", "Email is required.", "Enter a valid email address.".
- Resolved: `filter({ has })`, `getByRole`, `locator.or()`, `allInnerTexts()` and
  `toHaveAccessibleDescription()` are in research/01 (Locators page, LocatorAssertions list). `or()` matches in
  page order; `cell()` relies on that, and the green run proves it (the Email cell of "Avery Abbot" is found).
- Open: the UML class diagrams and the DevTools Accessibility pane on a row are captured at recording time.
