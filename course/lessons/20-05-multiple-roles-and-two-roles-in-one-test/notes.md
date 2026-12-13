# 20.5 Multiple roles, and two roles in one test

- **Type:** demo
- **Code:** `auth-files.ts`, `roles.setup.ts`, `roles.config.ts`, `viewer.test.ts`, `two-roles.test.ts`, `role-fixtures.ts`, `role-fixtures.test.ts`
- **Playwright:** 1.66.0

## What it demonstrates

No logging out and in again inside a test. `roles.setup.ts` writes three state files (admin, manager, viewer),
one setup test per role. `viewer.test.ts` picks a role for a whole file with `test.use({ storageState })`: the
viewer clicks "Mark paid" and gets "You do not have permission to do that." `two-roles.test.ts` puts two users in
one test with two `browser.newContext({ storageState })` calls: the admin marks ORD-1007 paid, and the viewer's
page shows "Status: Paid" after a reload. `role-fixtures.ts` turns the same idea into `adminPage` and `viewerPage`
fixtures that create and close their own contexts.

The tests are `*.test.ts` because they need this lesson's config (setup project first); the root config collects
only `*.spec.ts`. Each test uses its own order (ORD-1002, ORD-1007, ORD-1012), so they can run in parallel.

## Commands on camera

```sh
npx playwright test -c course/lessons/20-05-multiple-roles-and-two-roles-in-one-test/roles.config.ts
npx playwright test -c course/lessons/20-05-multiple-roles-and-two-roles-in-one-test/roles.config.ts two-roles --trace on
npx playwright show-report
```

Real results on 2026-12-12, chromium, run while holding the port-4100 lock: `6 passed (1.9s)` (three setup tests,
then `a viewer cannot mark an order paid`, `the viewer sees what the admin changed`,
`admin and viewer as fixtures`); the whole config with `--trace on`: `6 passed (1.4s)`. The lesson checker and typecheck show no
problems in this folder. TODO(recording): admin and viewer windows side by side on the order, and the trace with
two pages in one test.

## Deliberate failure

None.

## VERIFY

- Resolved: https://playwright.dev/docs/auth via research/01-playwright-docs.md: multiple roles as several setup
  tests writing several files; `test.use({ storageState: ... })` per file or group; two roles in one test with
  `browser.newContext({ storageState })` twice; the `adminPage` / `userPage` fixtures that each create their own
  context. https://playwright.dev/docs/browser-contexts (Isolation) via the same file: contexts are separate,
  incognito-like sessions.
- Resolved: from the running app: on `/orders/ord_002` the viewer sees the "Mark paid" button, and clicking it
  shows "You do not have permission to do that." in the status region "Notifications"; the page text
  "Status: Placed" / "Status: Paid". ORD-1002, ORD-1007 and ORD-1012 are `placed` in the seed.
- Open: none.
