# 50.8 The same prompt, with and without the rule files

- **Type:** demo
- **Code:** `prompt.md`, `viewer-cannot-delete.spec.ts`, `fixtures.ts`, `pages/customer-detail.page.ts`
- **Playwright:** 1.66.0

## What it demonstrates

The comparison set-up: one prompt ("Add a test that a viewer cannot delete a customer"), two fresh sessions, one
without the handbook and skills and one with them, then the same check command on both. `prompt.md` fixes the
wording and the steps. `viewer-cannot-delete.spec.ts` is the test we expect from the session with the rules:
fixtures, a page object, a fresh workspace, and proof from both the screen (the permission toast, the customer
still there) and the API (the customer still answers 200).

## Commands on camera

```sh
npm run check
python3 course/tools/verify-lesson.py course/lessons/50-08-the-same-prompt-with-and-without-the-rule-files
```

Real result of the verifier on 2026-12-12: `1 passed (990ms)`, `VERIFY PASS`.

## Deliberate failure

None. The two live sessions are the comparison; if the session without rules does fine, the lecture says so.

## VERIFY

- Resolved on a running Orderly (2026-12-12): as viewer on `/customers/cus_001`, "Delete customer" opens a native
  confirm "Delete Avery Abbot? This cannot be undone."; accepting sends `DELETE /api/customers/cus_001`, which
  answers 403 `{"error":{"code":"forbidden","message":"Your role does not allow this action."}}`; the toast in
  status "Notifications" reads "You do not have permission to do that."; the page stays on the customer.
- Open: both live sessions, their diffs side by side, their check runs, and Orderly /customers as each test runs.
  Nothing about the "without" diff is written in advance.
- Open: `fixtures.ts` and `pages/` are lesson-local stand-ins for the framework part, which is not in the repo yet.
  The "with rules" branch must use the framework's real fixtures and page objects.
