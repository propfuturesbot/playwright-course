# 34.7 Hybrid tests: act in one place, check in the other

- **Type:** demo
- **Code:** `hybrid.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Two doors into the same data. The first test creates an order through the API and finds it on the orders page.
The second deletes a customer in the UI (accepting the native confirm) and confirms through the API that the
customer is gone (404) and that the audit log holds the DELETE with status 200. One sign-in serves both: the
session cookie sits in the page's context, and `page.request` uses that context. `test.step` labels which door each
step uses, so the trace shows API and UI steps together.

## Commands on camera

```sh
npx playwright test hybrid.spec.ts --reporter=list --trace on
npx playwright show-report
```

Real result on 2026-12-12 (`python3 course/tools/verify-lesson.py`, chromium, fresh Orderly, `…` is the lesson
path), then `VERIFY PASS`:

```text
$ npx playwright test course/lessons/34-07-hybrid-tests-act-in-one-place-check-in-the-other --project=chromium --reporter=list
Running 2 tests using 2 workers
  ✓  1 [chromium] › …/hybrid.spec.ts:16:1 › an order made through the API shows in the table @smoke (169ms)
  ✓  2 [chromium] › …/hybrid.spec.ts:46:1 › a customer deleted in the UI is gone from the API (250ms)
  2 passed (981ms)
```

The `--trace on` and `show-report` runs were not made here: the trace and the report are opened and shown by a person. TODO(recording).

## Deliberate failure

None.

## VERIFY

- Resolved: "`browserContext.request` / `page.request` (shares cookies with the browser context: sends `Cookie`,
  applies `Set-Cookie`)" (research/01-playwright-docs.md, API testing).
- Resolved: Orderly has no audit log PAGE (SPEC.md lists it under later slices), but `GET /api/audit` exists
  (admin only, `{ items: [{ id, at, userId, method, path, status }], total }`, an entry for every mutating call;
  CONTRACT-NOTES.md). The test checks the audit through the API, which is what the outline's second door is.
- Open: the outline's "audit log page" capture cannot be recorded until the app has the page; show the
  `/api/audit` JSON instead. The trace capture is recording work.
