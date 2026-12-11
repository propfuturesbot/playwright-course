# 10.2 The common locator assertions

- **Type:** demo
- **Code:** `common-assertions.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

One test per group of everyday locator assertions on Orderly. The customers table: `toBeVisible`, `toBeHidden`
(the empty-state text is not there), `toHaveCount` on the table rows, `toHaveText` against `toContainText` on the
row-count line. The search box: `toHaveValue` and `toBeFocused`. Controls: `toBeChecked` (and `.not.toBeChecked`),
`toBeDisabled` on "Previous" and `toBeEnabled` on "Next" on page 1, `toHaveAccessibleName` on a checkbox found by
position. The order form after "Place order" with nothing filled in: `toHaveAttribute('aria-invalid', 'true')` on
the Customer field and the inline error "Choose a customer." with `toBeVisible`.

## Commands on camera

```sh
npx playwright test common-assertions.spec.ts
npx playwright test common-assertions.spec.ts --ui
```

Real result of the first command on 2026-12-10: `4 passed`. The `--ui` run is interactive and was not run here.

## Deliberate failure

Edit `common-assertions.spec.ts` (do not commit it), then run
`npx playwright test common-assertions.spec.ts -g "customers table"`:

- old text:

  ```ts
    await expect(summary).toHaveText(
      'Showing 1 to 10 of 60 customers',
    );
  ```

- new text: `  await expect(summary).toHaveText('of 60');`

This shows the difference between the two text matchers: `toHaveText` with a string wants the whole text, while
the next line, `toContainText('of 60')`, passes. Real output of that edit on 2026-12-10, run on a temporary copy
(`…` stands for the copy's path):

```text
    Error: expect(locator).toHaveText(expected) failed

    Locator:  getByText('Showing')
    Expected: "of 60"
    Received: "Showing 1 to 10 of 60 customers"
    Timeout:  5000ms

    Call log:
      - Expect "toHaveText" getByText('Showing') with timeout 5000ms
      - waiting for getByText('Showing')
        14 × locator resolved to <p class="row-count">Showing 1 to 10 of 60 customers</p>
           - unexpected value "Showing 1 to 10 of 60 customers"
```

The test took 5.1 s: the assertion retried for its full 5 seconds.

## VERIFY

- Resolved: every matcher used is in the auto-retrying list of the assertions page (research file, section
  "Assertions"); `toHaveAccessibleName` and `toHaveAttribute(name, value)` were read on the
  `LocatorAssertions` API page on 2026-12-10.
- Resolved: names come from accessibility snapshots of the running app on 2026-12-10: table "Customers",
  searchbox "Search customers", checkbox "Select Avery Abbot", the first checkbox "Select all customers on this
  page", buttons "Previous" (disabled on page 1) and "Next", combobox "Customer" with `aria-invalid="true"` and the
  text "Choose a customer." after an empty "Place order", spinbutton "Quantity" with value 1, radio "Normal"
  checked. Searching "Abbot" gives "Showing 1 to 5 of 5 customers".
- Resolved: the empty "Place order" is stopped by the form's own validation; no order is created, so the test
  uses the shared demo admin.
- Open: the outline mentions an "error summary" on the order form. The built order form shows inline errors only
  (no summary list), so the lesson uses the inline error. The sign-up page has the summary, if it is wanted.
- Open: `toBeFocused` is shown on the search box. The order form does not move focus to the first invalid field
  (a real run of `toBeFocused` on the Customer field failed), so focus is not checked there.
