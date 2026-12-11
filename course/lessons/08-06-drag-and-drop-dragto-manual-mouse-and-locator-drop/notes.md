# 8.6 Drag and drop: `dragTo`, manual mouse and `locator.drop`

- **Type:** demo
- **Code:** `drag-and-drop.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Three techniques. `dragTo()` moves the task "Call new leads" from the "To do" list to "Done" on the kanban board
(HTML5 drag and drop; the move is saved, so the test creates its own workspace). The manual sequence `hover()`,
`mouse.down()`, two `hover()` calls over the target, `mouse.up()` reorders the "Priorities" list, which is built on
pointer events only. `locator.drop({ files })` drops an in-memory file on the "Drop files from outside" zone, which
has no source element in the page.

## Commands on camera

```sh
npx playwright test drag-and-drop.spec.ts
npx playwright test drag-and-drop.spec.ts --ui
```

Real result on 2026-12-10: `3 passed`.

## Deliberate failure

None. Checked on 2026-12-10 on a temporary copy: replacing the five manual lines with
`await list.getByText('Archive closed orders').dragTo(target);` also passed on the Priorities list. So the lecture must
not claim that `dragTo()` fails there; it shows the manual steps as the fallback for pages that need them.

## VERIFY

- Resolved: `dragTo()` and the manual sequence with `hover()`, `mouse.down()`, `mouse.move()`, `mouse.up()`, and the
  note that pages relying on `dragover` need at least two mouse moves, are on the Actions guide. `dragTo` options
  include `steps` (1.57) and `scroll` (1.62) on the Locator API page; not used here.
- Resolved (outline VERIFY): `locator.drop(payload)` from the Locator API page: added in 1.60, "Simulate an external
  drag-and-drop of files or clipboard-like data onto this locator", payload `files` and/or `data`; options
  `position`, `signal`, `timeout`.
- Resolved: names from the running app: lists "To do", "Doing", "Done", "Priorities"; test id `column-count-done`
  ("4 tasks" after the move); test id `external-drop-zone`; list "Dropped files". Priorities order:
  `app/web/src/pages/Tasks.tsx`.
