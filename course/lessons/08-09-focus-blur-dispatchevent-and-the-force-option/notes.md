# 8.9 `focus`, `blur`, `dispatchEvent` and the `force` option

- **Type:** demo
- **Code:** `focus-blur.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Two legitimate uses: `blur()` saves the renamed "Project name" field, which saves when it loses focus; `focus()` shows
the "Shipping info" tooltip that keyboard users see. Then the honest click: "Send report" is covered by an overlay for
2 seconds, and a plain `click()` waits until the button really receives the click. The two edits below show what
`force` and `dispatchEvent` do to that test.

## Commands on camera

```sh
npx playwright test focus-blur.spec.ts
```

Real result of the committed file on 2026-12-10: `3 passed` (the overlay test took 2.7 s: the click waited).

## Deliberate failure

Edit 1, `force` (do not commit it):

- old text: `  await page.getByRole('button', { name: 'Send report' }).click();`
- new text:
  ```
    await page
      .getByRole('button', { name: 'Send report' })
      .click({ force: true });
  ```

The forced click does not wait for the overlay, so the click lands on the overlay, and the button never gets it. Real
output on 2026-12-10, run on a temporary copy:

```text
    Error: expect(locator).toBeVisible() failed

    Locator: getByText('Report sent')
    Expected: visible
    Timeout: 5000ms
    Error: element(s) not found
```

Edit 2, `dispatchEvent` (do not commit it):

- old text: `  await page.getByRole('button', { name: 'Send report' }).click();`
- new text:
  ```
    await page
      .getByRole('button', { name: 'Send report' })
      .dispatchEvent('click');
  ```

Real result on 2026-12-10: the test passed in 158 ms, while the overlay was still on top. Green, but no user could
have done it.

The receives-events log of the honest click is shown in 9.2.

## VERIFY

- Resolved: `blur`, `dispatchEvent`, `focus` run no actionability checks; `force` "disables non-essential checks,
  e.g. the receives-events check" (actionability page). `dispatchEvent`: "Regardless of the visibility state of the
  element, `click` is dispatched" (Locator API).
- Resolved: names from the running app: "Spring catalog" / textbox "Project name" (saves on Enter or on blur),
  button "Shipping info" with tooltip "Orders placed before 2 PM ship the same day", button "Send report" under test
  id `cover-overlay` for 2 seconds, result "Report sent".
- Open (app gap): the cookie banner and the form that validates on blur are later slices of Orderly. The overlay on
  `/playground/waiting` replaces the banner; the rename field replaces the blur validation. Note the real behaviour
  differs from the outline: a forced click on a covered button does not go green here, it hits the overlay;
  `dispatchEvent` is the call that goes green.
