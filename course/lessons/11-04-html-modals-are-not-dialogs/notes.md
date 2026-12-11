# 11.4 HTML modals are not dialogs

- **Type:** demo
- **Code:** `modals.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

HTML modals are part of the page, so they are tested with ordinary locators. On the Playground dialogs page: the
"Edit profile" modal (an HTML `<dialog>` with `aria-modal`) is found with `getByRole('dialog', { name })`, actions
are scoped to it by chaining, focus starts in its first field and returns to "Open modal" when it closes
(`toBeFocused`), and it closes with `toBeHidden`. A `page.on('dialog')` listener in the same test records nothing:
that event is only for browser dialogs. Then the nested "Delete profile?" modal on top of the first, and the
"Filters" drawer.

## Commands on camera

```sh
npx playwright test modals.spec.ts
npx playwright test modals.spec.ts --ui
```

Real result of the first command on 2026-12-10: `3 passed`. The `--ui` run is interactive and was not run here.

## Deliberate failure

A click on a control behind the open modal. Edit `modals.spec.ts` (do not commit it), then run
`npx playwright test modals.spec.ts -g "edit inside"`:

- old text: `  await openModal.click();`
- new text:

  ```ts
    await openModal.click();
    await page
      .getByRole('button', { name: 'Open drawer' })
      .click({ timeout: 5_000 });
  ```

The `timeout` is there so the failure prints its call log after 5 s; without it the click waits for the whole
30 s test timeout (real run: `Test timeout of 30000ms exceeded.` and no call log). Real output on 2026-12-10, on
a temporary copy (`…` is the copy's path):

```text
    TimeoutError: locator.click: Timeout 5000ms exceeded.
    Call log:
      - waiting for getByRole('button', { name: 'Open drawer' })
        - locator resolved to <button type="button" class="button">Open drawer</button>
      - attempting click action
        2 × waiting for element to be visible, enabled and stable
          - element is visible, enabled and stable
          - scrolling into view if needed
          - done scrolling
          - <dialog open="" class="dialog" aria-modal="true" id="example-modal" aria-labelledby="example-modal-title">…</dialog> intercepts pointer events
        - retrying click action
```

## VERIFY

- Resolved: names from the running app: buttons "Open modal", "Open drawer"; dialog "Edit profile" with textbox
  "Display name" (focused on open) and buttons "Cancel", "Delete profile", "Save"; nested dialog "Delete profile?"
  with "Keep profile" and "Delete"; dialog "Filters" with checkbox "Open orders only" and "Apply filters"; result
  texts "Profile saved", "Profile deleted", "Filters applied: open orders only".
- Resolved: the per-action `timeout` option (`locator.click({ timeout: 10_000 })`) is on the Timeouts page; the
  "intercepts pointer events" line is Playwright's actionability check (Auto-waiting page: the element must
  receive events).
- Open: the outline mentions `within` for scoping. Chaining is used here; `locator.within(parent)` is on the
  Locators page ("a Save button inside a particular dialog") and can be shown as the second form if wanted.
