# 2.2 The accessibility tree and why Playwright locators lean on it

- **Type:** demo
- **Code:** `role-and-name.spec.ts`
- **Playwright:** 1.66.0

Added 2026-12-13 (owner rule: every lecture shows real code and a real run).

## What it demonstrates

The accessibility tree of Orderly's customers page header, read by Playwright. `locator.ariaSnapshot()` prints the
header the way assistive technology sees it: a level 1 heading "Customers", a button "Export CSV" and a link "New
customer" (with its `/url`). `toMatchAriaSnapshot` asserts those three nodes. The second test uses the same role and
name: `getByRole('button', { name: 'New customer' })` finds nothing (count 0: it looks like a button but its role is
link), a CSS path by position (`main .page-header .page-actions > :nth-child(2)`) finds the same element today, and
`getByRole('link', { name: 'New customer' })` clicks it and lands on `/customers/new`.

## Commands on camera

```sh
npx playwright test course/lessons/02-02-the-accessibility-tree-and-why-playwright-locators-lean-on-it --project=chromium --workers=1
```

Real result on 2026-12-13 (macOS, Orderly on port 4100, paths shortened):

```text
Running 2 tests using 1 worker
- heading "Customers" [level=1]
- button "Export CSV"
- link "New customer":
  - /url: /customers/new
  ✓  1 [chromium] › …/role-and-name.spec.ts:13:1 › the header in the accessibility tree (131ms)
  ✓  2 [chromium] › …/role-and-name.spec.ts:25:1 › find New customer by role and name (146ms)
  2 passed (657ms)
```

## Deliberate failure

None. (The CSS path is not broken on camera; the comment and narration only say a redesign that moves the link
would break it.)

## VERIFY

- Resolved: the header markup (`h1`, `button` Export CSV, React Router `Link` New customer inside
  `.page-actions`) in `app/web/src/pages/Customers.tsx`.
- Resolved: `ariaSnapshot()` / `toMatchAriaSnapshot` (partial match of the listed nodes):
  https://playwright.dev/docs/aria-snapshots; role locators first: https://playwright.dev/docs/locators
- Open: nothing.
