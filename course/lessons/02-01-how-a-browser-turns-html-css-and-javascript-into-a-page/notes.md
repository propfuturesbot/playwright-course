# 2.1 How a browser turns HTML, CSS and JavaScript into a page

- **Type:** demo
- **Code:** `live-page.spec.ts`
- **Playwright:** 1.66.0

Added 2026-12-13 (owner rule: every lecture shows real code and a real run).

## What it demonstrates

The film's two DevTools findings, checked by a test. First, HTML versus the live DOM: `page.request.get('/customers')`
fetches the HTML the server sends for Orderly's customers page. Its body is only `<div id="root"></div>`, and the
test expects it not to contain "Avery Abbot". Then the real page loads, the app's JavaScript asks
`/api/customers?...` for the list (the test waits for that response and prints its status, 200), and the row for
Avery Abbot appears in the table named Customers. Second, CSS: on `/playground/locators` the "Hidden duplicates"
exercise has two "Apply coupon" buttons in the DOM, and only one is visible. The test counts 2 in the DOM, 1 with
`filter({ visible: true })`, expects the first one `toBeHidden()`, and reads its parent's computed `display`:
`none`.

## Commands on camera

```sh
npx playwright test course/lessons/02-01-how-a-browser-turns-html-css-and-javascript-into-a-page --project=chromium --workers=1
```

Real result on 2026-12-13 (macOS, Orderly on port 4100, paths shortened):

```text
Running 2 tests using 1 worker
source: <body>
    <div id="root"></div>
  </body>
customers request: 200
  ✓  1 [chromium] › …/live-page.spec.ts:12:1 › the rows are not in the HTML source (150ms)
in the DOM: 2, visible: 1, parent: none
  ✓  2 [chromium] › …/live-page.spec.ts:31:1 › in the DOM, but hidden by CSS (126ms)
  2 passed (690ms)
```

## Deliberate failure

None.

## VERIFY

- Resolved: Orderly serves the same `index.html` for `/customers` (body `<div id="root"></div>`, the app's script
  in the head); the rows come from `GET /api/customers` (`app/web/src/pages/Customers.tsx`, "Loading customers..."
  row while the list is pending).
- Resolved: the hidden copy is a `<div style={{ display: 'none' }}>` around the second button
  (`app/web/src/pages/playground/Locators.tsx`, exercise "Hidden duplicates").
- Resolved: `locator.filter({ visible: true })` and `toBeHidden()`: https://playwright.dev/docs/api/class-locator
- Open: nothing.
