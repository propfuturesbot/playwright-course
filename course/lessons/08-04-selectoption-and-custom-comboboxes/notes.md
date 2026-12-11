# 8.4 `selectOption` and custom comboboxes

- **Type:** demo
- **Code:** `select.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

`selectOption()` on native selects: by value (`'banana'`), by label (`{ label: 'Cherry' }`), and several values on a
multi-select, checked with `toHaveValue` and `toHaveValues`. Then two custom ARIA comboboxes that are not `<select>`
elements, driven like a user: the customers page "Country" filter (click, then click the option "Germany"), and the
order form's "Customer" autocomplete, whose options come from the server after you type.

## Commands on camera

```sh
npx playwright test select.spec.ts
npx playwright test select.spec.ts --ui
```

Real result on 2026-12-10: `3 passed`.

## Deliberate failure

The tempting move: `selectOption` on the custom combobox. Edit `select.spec.ts` (do not commit it):

- old text:
  ```
    await page.getByRole('combobox', { name: 'Country' }).click();
    await page.getByRole('option', { name: 'Germany' }).click();
  ```
- new text:
  ```
    await page
      .getByRole('combobox', { name: 'Country' })
      .selectOption('Germany');
  ```

Real output on 2026-12-10, run on a temporary copy (it fails at once):

```text
    Error: locator.selectOption: Error: Element is not a <select> element
    Call log:
      - waiting for getByRole('combobox', { name: 'Country' })
        - locator resolved to <input type="text" role="combobox" autocomplete="off" id="filter-country" value="Any country" aria-expanded="false" aria-autocomplete="list"/>
      - attempting select option action
        - waiting for element to be visible and enabled
```

## VERIFY

- Resolved: `selectOption('blue')`, `selectOption({ label: 'Blue' })`, `selectOption(['red', 'green', 'blue'])`
  (Actions guide); "If the target element is not a `<select>` element, this method throws an error" (Locator API).
  `toHaveValues`: "Ensures the Locator points to multi-select/combobox ... and the specified values are selected".
- Resolved (outline VERIFY): the custom combobox roles from the running app and
  `app/web/src/components/Combobox.tsx`: an `input` with role `combobox`, a `listbox` named "Options", `option`
  items. "Germany" leaves 8 customers ("Showing 1 to 8 of 8 customers"). Typing "Imani" in "Customer" offers
  "Imani Abbot".
- Resolved: `/playground/inputs` selects: "Favorite fruit" (values apple, banana, cherry), multi-select "Colors"
  (red, green, blue, yellow).
