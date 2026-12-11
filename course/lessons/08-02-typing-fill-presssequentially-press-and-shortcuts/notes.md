# 8.2 Typing: `fill`, `pressSequentially`, `press` and shortcuts

- **Type:** demo
- **Code:** `typing.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

`fill()` for a text, a number and a textarea field (checked through the page's "Current values" summary), and for a
native date input in `yyyy-mm-dd` form. `pressSequentially()` with `delay` for the "Card number" field, which builds
its value from key presses and ignores `fill()`. `press('Control+K')` on the shortcut area opens the command
palette; `press('Escape')` closes it.

## Commands on camera

```sh
npx playwright test typing.spec.ts
npx playwright test typing.spec.ts --ui
```

Real result on 2026-12-10: `4 passed`.

## Deliberate failure

Show why the card field needs `pressSequentially`. Edit `typing.spec.ts` (do not commit it):

- old text: `  await card.pressSequentially('4242424242424242', { delay: 50 });`
- new text: `  await card.fill('4242424242424242');`

Real output on 2026-12-10, run on a temporary copy:

```text
    Error: expect(locator).toHaveValue(expected) failed

    Locator:  getByLabel('Card number')
    Expected: "4242 4242 4242 4242"
    Received: ""
    Timeout:  5000ms

    Call log:
      - Expect "toHaveValue" getByLabel('Card number') with timeout 5000ms
      - waiting for getByLabel('Card number')
        14 × locator resolved to <input value="" type="text" id="card-number" autocomplete="off" inputmode="numeric" placeholder="0000 0000 0000 0000" aria-describedby="card-number-hint"/>
           - unexpected value ""
```

## VERIFY

- Resolved: `fill()` and the date format `'2020-02-02'`, `pressSequentially` with optional `delay` ("Time to wait
  between key presses in milliseconds. Defaults to 0"), `press('Enter')`, `'Control+ArrowRight'`, `'Shift+A'` and
  the caution "Most of the time, you should input text with locator.fill()" are from the Actions guide and the
  Locator API page.
- Resolved (outline VERIFY): `locator.type()` is in the Deprecated section of the Locator API page; its notice says
  "In most cases, you should use locator.fill() instead." It is named in the lecture and never used.
- Resolved (outline VERIFY): Orderly's shortcut is Control+K on the shortcut area of `/playground/inputs` (dialog
  "Command palette", field "Search commands", list "Results"). The page also accepts Meta+K.
- Resolved: `press`, `pressSequentially` and `focus` run no actionability checks (actionability page).
- Open (app gap): Orderly has no `input type="time"` (the guide's `'13:15'` example) and its customer autocomplete
  reacts to `fill()` as well, so the "only pressSequentially triggers suggestions" case is the card field instead.
