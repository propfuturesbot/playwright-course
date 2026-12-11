# 8.5 Hover, context menus and tooltips

- **Type:** demo
- **Code:** `hover.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Content that exists only after the pointer arrives: `hover()` on "Reports" opens a hover menu, then a menu item is
clicked; `hover()` on "Copy email" on a customer's page shows its tooltip (`role="tooltip"`); a right-click opens
the "File actions" context menu. Each ends with a web-first assertion on what was revealed.

## Commands on camera

```sh
npx playwright test hover.spec.ts
npx playwright test hover.spec.ts --ui
```

Real result on 2026-12-10: `3 passed`.

## Deliberate failure

None.

## VERIFY

- Resolved: `hover()` waits for Visible, Stable and Receives Events only (actionability page); it uses the mouse "to
  hover over the center of the element" (Locator API). `click({ button: 'right' })` is on the Actions guide.
- Resolved: names from the running app: button "Reports" opens menu "Reports" (items "Sales by month", "Stock
  levels", "Late orders"; result "Opened report: Stock levels"); on `/customers/cus_001` button "Copy email" with
  tooltip "Copy the email address to the clipboard"; the context area opens menu "File actions" (Rename, Duplicate,
  Archive).
- Open (app gap): the outline's header hover menu, truncated-name tooltip and customers-row context menu do not exist.
  The header has an "Account" menu button that opens on click, not on hover. The Playground mouse page and the
  customer detail tooltip stand in.
