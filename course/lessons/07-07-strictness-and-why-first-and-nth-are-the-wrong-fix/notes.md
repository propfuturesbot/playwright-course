# 7.7 Strictness, and why `first()` and `nth()` are the wrong fix

- **Type:** demo
- **Code:** `strictness.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Every customers-table row has a menu button named "Actions for <name>". Counting all of them is fine
(`toHaveCount(10)`): strictness applies to actions on one element. To open one row's menu, the committed test
scopes the button to the row with `filter({ hasText })`. The two edits below show the strict mode error, and that
`first()` silences it by clicking the wrong row.

## Commands on camera

```sh
npx playwright test strictness.spec.ts
```

Real result of the committed file on 2026-12-10: `2 passed`.

## Deliberate failure

Edit 1, the unscoped locator (do not commit it):

- old text: `  await row.getByRole('button', { name: 'Actions for' }).click();`
- new text: `  await page.getByRole('button', { name: 'Actions for' }).click();`

Real output on 2026-12-10, run on a temporary copy (first lines; the list goes on to 10):

```text
    Error: locator.click: Error: strict mode violation: getByRole('button', { name: 'Actions for' }) resolved to 10 elements:
        1) <button type="button" class="icon-button" aria-haspopup="menu" aria-expanded="false" id="customer-actions-cus_001" aria-label="Actions for Avery Abbot">…</button> aka getByRole('button', { name: 'Actions for Avery Abbot' })
        2) <button type="button" class="icon-button" aria-haspopup="menu" aria-expanded="false" id="customer-actions-cus_051" aria-label="Actions for Avery Calloway">…</button> aka getByRole('button', { name: 'Actions for Avery Calloway' })
```

It failed at once (0.3 s): a strict mode violation is not retried.

Edit 2, the "don't do this" shortcut (do not commit it):

- old text: `  await row.getByRole('button', { name: 'Actions for' }).click();`
- new text: `  await page.getByRole('button', { name: 'Actions for' }).first().click();`

No strictness error any more: the click opened the menu of the first row, Avery Abbot, and the test then failed
on the menu it expected. Real output on 2026-12-10:

```text
    Error: expect(locator).toBeVisible() failed

    Locator: getByRole('menu', { name: 'Actions for Blake Birch' }).getByRole('menuitem', { name: 'Delete' })
    Expected: visible
    Timeout: 5000ms
    Error: element(s) not found
```

## VERIFY

- Resolved: names from the running app: button "Actions for Blake Birch", menu "Actions for Blake Birch" with menu
  items "Edit" and "Delete" (`app/web/src/components/MenuButton.tsx`). The test opens the menu and never clicks
  Delete, so it changes no data.
- Resolved: strictness ("any single-element operation throws if more than one element matches; multi-element
  operations such as `count()` are fine") and "`first()`, `last()`, `nth()` are not recommended" are from the
  locators guide.
- Open: the outline's `getByRole('button', { name: 'Delete' })` per row does not exist: Delete is inside each row's
  menu. "Actions for" plays that part.
