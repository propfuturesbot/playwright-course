# 9.2 Which action waits for what, and reading a timeout

- **Type:** demo
- **Code:** `wait-for-what.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Three tests on what the per-action table predicts. `click()` on "Send report" waits about 2 seconds until the overlay
is gone (Receives Events). `fill()` on "Nickname" waits until its region stops being `inert` (Not Inert), then the
save works. The order form's "Due date" field is read-only, so `not.toBeEditable()` holds and the date is picked with
the calendar. The two edits below produce the call logs that name the failed check.

## Commands on camera

```sh
npx playwright test wait-for-what.spec.ts
npx playwright test wait-for-what.spec.ts --debug
```

Real result of the first command on 2026-12-10: `3 passed` (3.1 s). `--debug` opens the Inspector and was not run
here.

## Deliberate failure

Edit 1, `fill` on the read-only field (do not commit it):

- old text: `  await expect(dueDate).not.toBeEditable();`
- new text: `  await dueDate.fill('2026-02-02', { timeout: 2000 });`

The `timeout` keeps the run short; without it, the runner has no action timeout and the test runs into its 30 second
test timeout with no call log (seen in a real run). Real output on 2026-12-10, run on a temporary copy:

```text
    TimeoutError: locator.fill: Timeout 2000ms exceeded.
    Call log:
      - waiting for getByLabel('Due date')
        - locator resolved to <input readonly value="" type="text" data-value="" id="order-due-date" placeholder="No date chosen"/>
        - fill("2026-02-02")
      - attempting fill action
        2 × waiting for element to be visible, enabled and editable
          - element is not editable
        - retrying fill action
        - waiting 20ms
```

Edit 2, a click that gives up before the overlay goes:

- old text: `  await page.getByRole('button', { name: 'Send report' }).click();`
- new text:
  ```
    await page
      .getByRole('button', { name: 'Send report' })
      .click({ timeout: 1000 });
  ```

Real output on 2026-12-10:

```text
    TimeoutError: locator.click: Timeout 1000ms exceeded.
    Call log:
      - waiting for getByRole('button', { name: 'Send report' })
        - locator resolved to <button type="button" class="button">Send report</button>
      - attempting click action
        2 × waiting for element to be visible, enabled and stable
          - element is visible, enabled and stable
          - scrolling into view if needed
          - done scrolling
          - <div class="cover-overlay" data-testid="cover-overlay">Loading...</div> intercepts pointer events
        - retrying click action
```

## VERIFY

- Resolved: the per-action table (click: Visible, Stable, Receives Events, Enabled, Not Inert; hover and dragTo:
  Visible, Stable, Receives Events; fill and clear: Visible, Enabled, Editable, Not Inert; no checks for blur,
  dispatchEvent, focus, press, pressSequentially, setInputFiles), "Editable = enabled and not readonly", and
  `TimeoutError` are from the actionability page. "Not Inert" arrived in 1.65 (release notes). No default action
  timeout in the test runner: section 7.0 item 19 of `research/01-playwright-docs.md`.
- Resolved (outline VERIFY): Orderly has an `inert` region: test id `inert-region` on `/playground/waiting`, inert for
  2 seconds, with field "Nickname" and button "Save nickname".
- Open: the outline's "toast that disappears" over a control does not exist as such; the overlay plays that part.
  The Inspector's actionability log with `--debug` needs a person at the screen.
