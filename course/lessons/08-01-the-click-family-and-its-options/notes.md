# 8.1 The click family and its options

- **Type:** demo
- **Code:** `click-family.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

A plain `click()` on the "New order" link; `dblclick()` on the "Spring catalog" label, which turns it into a field
(renamed, then saved with `press('Enter')`); `click({ button: 'right' })` to open a context menu; and
`click({ position })` near the left end of the "Volume" slider, which sets it from 50 to 0.

## Commands on camera

```sh
npx playwright test click-family.spec.ts
npx playwright test click-family.spec.ts --ui
```

Real result on 2026-12-10: `4 passed`.

## Deliberate failure

None.

## VERIFY

- Resolved: `click()`, `dblclick()`, `click({ button: 'right' })`, `click({ modifiers: ['Shift'] })`,
  `click({ modifiers: ['ControlOrMeta'] })` and `click({ position: { x: 0, y: 0 } })` are on the Actions (input)
  guide; the checks a click runs (Visible, Stable, Receives Events, Enabled, Not Inert) are on the actionability page.
- Resolved: names from the running app: link "New order" on `/orders`, heading "New order"; on `/playground/mouse`
  "Spring catalog" (double-click shows textbox "Project name"), "Right-click the file ..." area, menu item "Archive",
  result "Last action: Archive"; on `/playground/inputs` slider "Volume" (0 to 100, step 5, starts at 50).
- Resolved: `position` counts from the top-left corner of the element (the guide's example clicks
  `{ x: 0, y: 0 }`); `{ x: 1, y: 5 }` gave 0 in a real run.
- Open (app gap): nothing in Orderly reacts to Shift-click or Control/Meta-click (no range selection, no multi-select
  by click), and there is no double-click-to-edit table cell or row context menu on the customers table. The
  `modifiers` option is therefore only named, not run. The Playground mouse page stands in for the rest.
