# 9.1 The six actionability checks

- **Type:** demo
- **Code:** `six-checks.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Four tests on `/playground/waiting`, one per check the page can show, and none with a wait of its own. Enabled:
"Confirm booking" is disabled for 3 seconds; the test sees it disabled, and the click waits until it is enabled.
Stable: "Claim reward" slides in for a second, and the click waits until it stops moving. Receives events: the
"Loading..." overlay covers "Send report" for 2 seconds, and the click waits until the button itself would get the
click. Not inert and editable: the Nickname region carries `inert` for 2 seconds, and `fill` waits until the field
can be typed in. Visible is checked before every one of these actions too.

## Commands on camera

```sh
npx playwright test six-checks.spec.ts
```

Real result on 2026-12-13: `4 passed`, with the default config and again with workers 1, video on and slowMo 500.

## Deliberate failure

Give the Enabled click less time than the button needs (do not commit it):

- old text: `  await confirm.click();`
- new text: `  await confirm.click({ timeout: 1000 });`

Real output on 2026-12-13, run on a temporary copy:

```text
    TimeoutError: locator.click: Timeout 1000ms exceeded.
    Call log:
      - waiting for getByRole('button', { name: 'Confirm booking' })
        - locator resolved to <button disabled type="button" class="button">Confirm booking</button>
      - attempting click action
        2 × waiting for element to be visible, enabled and stable
          - element is not enabled
        - retrying click action
        - waiting 20ms
```

## VERIFY

- Resolved: actionability page: the checks are Visible, Stable, Receives Events, Enabled, Editable and Not Inert;
  click needs Visible, Stable, Receives Events, Enabled and Not Inert; fill needs Visible, Enabled, Editable and Not
  Inert; Stable means the same bounding box for at least two animation frames; an element with zero opacity counts
  as visible. Not Inert arrived in 1.65 (release notes). Orderly SPEC and `Waiting.tsx`: enabled after 3 s, moves
  for 1 s, overlay for 2 s, inert for 2 s, all timed from page load.
- Open: none.
