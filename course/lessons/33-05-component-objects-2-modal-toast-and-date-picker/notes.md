# 33.5 Component objects 2: modal, toast and date picker

- **Type:** demo
- **Code:** `components/modal.ts`, `components/toast.ts`, `components/date-picker.ts`, `order-components.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Three components with tricky timing, each solving its waiting once, inside the component, with web-first
assertions and no sleeps. `ConfirmModal` clicks a button in a named dialog and returns only when the dialog is
hidden. `Toast` checks a message in the app's one status region "Notifications" while it is there (`toBeVisible`)
and after it has gone (`toBeHidden`; a toast lives 4 seconds). `DatePicker` opens Orderly's custom calendar, moves
month by month until the target month is shown (waiting for the month title to change after each click), clicks
the day by its full accessible name and waits for the field's `data-value`. The test fixes the browser's today
with `page.clock.setFixedTime()` because the calendar opens on today.

## Commands on camera

```sh
npx playwright test order-components.spec.ts
npx playwright test order-components.spec.ts --repeat-each=5
```

Real result of the first command on 2026-12-12 (through `course/tools/verify-lesson.py`, chromium, fresh Orderly):

```text
Running 3 tests using 3 workers

  ✓  1 [chromium] › …/order-components.spec.ts:25:1 › pick a due date in the next month (310ms)
  ✓  2 [chromium] › …/order-components.spec.ts:49:1 › cancel the modal and stay on the form (330ms)
  ✓  3 [chromium] › …/order-components.spec.ts:35:1 › place an order: modal, then toast (4.7s)

  3 passed (6.0s)
```

The toast test takes about 4.7 s because it waits for the toast to go (4 s).

Real result of the `--repeat-each=5` command on 2026-12-12 (run under the port lock, chromium): every repeat green,
the toast test 4.8 s to 5.0 s each time.

```text
  15 passed (6.6s)
```

## Deliberate failure

None.

## VERIFY

- Resolved, from `app/web/src/components/Modal.tsx` and `pages/OrderForm.tsx`: "Place order" opens the dialog
  "Place order?" with buttons "Cancel" and "Place order"; the order then saves with the toast
  "Order ORD-1041 placed" (the next number in a fresh workspace).
- Resolved, from `components/Toasts.tsx`: one region with role `status` named "Notifications"; a toast disappears
  after 4000 ms. `expectGone` uses a 10 s timeout so it does not depend on the 5 s default.
- Resolved, from `components/DatePicker.tsx`: the field "Due date" is a read-only text input with
  `data-value="YYYY-MM-DD"`; the button "Open calendar" opens the dialog "Choose date"; "Previous month" and
  "Next month" buttons; day buttons are named with the long date ("Tuesday, February 3, 2026", en-US, UTC); the
  calendar opens on the browser's `Date.now()`.
- Resolved: `page.clock.setFixedTime()` fixes `Date.now()` while timers keep running (research/01, Clock), so the
  toast's 4 second timer still runs.
- Open: the date picker finds "Open calendar" on the whole page; that is fine on the order form (one calendar),
  a page with two calendars would need a root locator.
- Open: DevTools Elements on the dialog and the calendar grid, and the UML diagrams, at recording time.
