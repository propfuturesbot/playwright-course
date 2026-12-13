# 34.5 Roles: admin, manager and viewer

- **Type:** demo
- **Code:** `roles.spec.ts`, `role-fixtures.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Role behaviour checked once per difference, not by copying every test three times. `role-fixtures.ts` makes one
fresh workspace per test and one signed-in page per role, each in its own browser context (its own cookies). The
viewer presses "Delete customer", accepts the native confirm, and the UI shows the refusal while the DELETE call
answers 403. The same refusal is checked at the API, next to the admin's 200. The last test uses two roles in two
contexts: an admin renames a customer's company and the manager sees it after a reload.

## Commands on camera

```sh
npx playwright test roles.spec.ts --reporter=list
npx playwright test roles.spec.ts --trace on
npx playwright show-report
```

Real result on 2026-12-12 (`python3 course/tools/verify-lesson.py`, chromium, fresh Orderly, `…` is the lesson
path), then `VERIFY PASS`:

```text
$ npx playwright test course/lessons/34-05-roles-admin-manager-and-viewer --project=chromium --reporter=list
Running 3 tests using 3 workers
  ✓  3 [chromium] › …/roles.spec.ts:29:1 › the API refuses the viewer too @smoke (180ms)
  ✓  1 [chromium] › …/roles.spec.ts:6:1 › a viewer cannot delete a customer in the UI @smoke (273ms)
  ✓  2 [chromium] › …/roles.spec.ts:47:1 › an admin change shows up for a manager (481ms)
  3 passed (1.7s)
```

The `--trace on` and `show-report` runs were not made here: the trace and the report are opened and shown by a person. TODO(recording).

## Deliberate failure

None.

## VERIFY

- Resolved: "Multiple roles in one test: `browser.newContext({ storageState: ... })` twice; or POM fixtures
  (`adminPage`, `userPage`) each creating its own context" (research/01-playwright-docs.md, Authentication). Here
  the contexts sign in through the API (`page.request` shares the context's cookies) instead of a storage file.
- Resolved: the UI does not hide the delete button from a viewer (no role checks in
  app/web/src/pages/CustomerDetail.tsx); the server answers 403 `forbidden` and the web app turns it into
  "You do not have permission to do that." (app/web/src/api/client.ts). Only admin may delete customers
  (CONTRACT-NOTES.md, Auth); `cus_021` has no orders, so the admin delete is 200.
- Open: the side-by-side windows and DevTools Network 403 capture, and the trace with both pages, are recording
  work (the trace run was not opened here).
