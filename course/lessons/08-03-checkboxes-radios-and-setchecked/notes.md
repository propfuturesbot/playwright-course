# 8.3 Checkboxes, radios and `setChecked`

- **Type:** demo
- **Code:** `checkboxes.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

`check()` states the wanted result: calling it again on a ticked box changes nothing; `uncheck()` clears it. The
same `check()` works on a radio button ("Medium") and on a `role="switch"` button ("Email notifications").
`setChecked()` takes the state as a value, so a loop can apply test data, and `toBeChecked({ checked })` asserts it.

## Commands on camera

```sh
npx playwright test checkboxes.spec.ts
npx playwright test checkboxes.spec.ts --ui
```

Real result on 2026-12-10: `3 passed`.

## Deliberate failure

The toggle trap. Edit `checkboxes.spec.ts` (do not commit it):

- old text (the second call, after the comment): `  await cheese.check();`
- new text: `  await cheese.click();`

Real output on 2026-12-10, run on a temporary copy:

```text
    Error: expect(locator).toBeChecked() failed

    Locator:  getByRole('checkbox', { name: 'Cheese' })
    Expected: checked
    Received: unchecked
    Timeout:  5000ms

      18 |   // Already checked, so check() leaves it as it is.
      19 |   await cheese.click();
    > 20 |   await expect(cheese).toBeChecked();
```

## VERIFY

- Resolved: `check()`: "If the element is already checked, this method returns immediately" (Locator API page).
  `setChecked()`, `check()` and `toBeChecked()` work with `input[type=checkbox]`, `input[type=radio]` and
  `[role=checkbox]` (Actions guide). `toBeChecked` option `checked`: "Provides state to assert for"
  (LocatorAssertions API page).
- Resolved by real run only: `check()` and `toBeChecked()` also worked on Orderly's `role="switch"` button with
  `aria-checked`. The docs name `[role=checkbox]`, not `switch`; say "worked here", not "documented".
- Resolved: names from the running app (`/playground/inputs`): checkboxes Cheese, Mushrooms, Olives, Peppers in group
  "Toppings"; radios Small, Medium, Large in radiogroup "Size"; switch "Email notifications".
- Open: the outline also mentions the order form's "Gift wrap" checkbox and row selection; both exist (row
  selection is used in 7.8) but are not in this spec.
