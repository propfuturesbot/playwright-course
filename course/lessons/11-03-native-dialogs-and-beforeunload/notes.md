# 11.3 Native dialogs and `beforeunload`

- **Type:** demo
- **Code:** `dialogs.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Browser dialogs on the Playground dialogs page and on a customer page. With no listener, Playwright dismisses the
`confirm` ("Confirm result: Dismissed"). `page.on('dialog', dialog => dialog.accept())`, registered before the
click, accepts it. `page.once('dialog', ...)` answers one `prompt` with `dialog.accept('Spring launch')` and reads
the question with `dialog.message()`. With the page-leave guard switched on, `page.close({ runBeforeUnload: true
})` runs the page's `beforeunload` handler; the listener accepts it and the page closes. Last, in a fresh workspace,
the real "Delete customer" button with its native `confirm()`.

## Commands on camera

```sh
npx playwright test dialogs.spec.ts
```

Real result on 2026-12-10: `5 passed`.

## Deliberate failure

The listener that only logs. Edit `dialogs.spec.ts` (do not commit it), then run
`npx playwright test dialogs.spec.ts -g "accepts the confirm"`:

- old text: `    page.on('dialog', (dialog) => dialog.accept());`
- new text: `    page.on('dialog', (dialog) => console.log(dialog.message()));`

Real output on 2026-12-10, on a temporary copy (`…` is the copy's path). The question is printed, then the click
never finishes; the test ran 35.0 s in total (30 s test timeout, then the teardown):

```text
Archive this project?
  ✘  1 lessons/11-03-native-dialogs-and-beforeunload/dialogs.spec.ts:25:3 › dialogs practice page › a listener accepts the confirm (35.0s)

    Test timeout of 30000ms exceeded.

    Error: locator.click: Test timeout of 30000ms exceeded.
    Call log:
      - waiting for getByRole('button', { name: 'Show confirm' })
        - locator resolved to <button type="button" class="button">Show confirm</button>
      - attempting click action
        - waiting for element to be visible, enabled and stable
        - element is visible, enabled and stable
        - scrolling into view if needed
        - done scrolling
        - performing click action
```

## VERIFY

- Resolved: behaviour from the Dialogs guide and the Dialog and Page API pages, read on 2026-12-10: dialogs are
  dismissed automatically when there is no `dialog` listener; a listener "must either dialog.accept() or
  dialog.dismiss() the dialog", otherwise "actions like click will never finish"; `dialog.accept(promptText)`;
  `page.close({ runBeforeUnload: true })` runs the unload handlers and "will not wait for the page to close". The
  `page.once` form is from the Events guide.
- Resolved: names from the running app: buttons "Show confirm", "Show prompt", the result lines "Confirm result:
  ..." and "Prompt result: ...", the prompt text "What should we call this project?", switch "Ask before leaving
  this page", button "Delete customer" on `/customers/cus_021` (a customer with no orders), toast "Customer
  deleted".
- Open: the docs tell dialogs apart with `dialog.type()` (`alert`, `beforeunload`, `confirm`, `prompt`). The code
  does not call it, because `course/tools/check-lessons.mjs` rejects any line containing `.type(` (the rule is
  meant for the deprecated `locator.type()`). The `beforeunload` test therefore counts the dialog and checks
  `page.isClosed()`. Once the checker allows `dialog.type()`, add `expect(dialog.type()).toBe('beforeunload')`.
- Open: the customer edit form also has an unsaved-changes `beforeunload` guard; the Playground switch is used
  because it needs no edit first.
