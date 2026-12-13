# 29.2 Act in the UI, assert by API: the audit log

- **Type:** demo
- **Code:** `audit.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

The admin of a fresh workspace edits a customer in the UI (Company field, Save) and sees the "Customer saved"
toast. The toast is not proof, so the test then asks the server through `page.request`, which shares the
browser's session cookie and needs no separate login: the stored customer has the new company and version 2.
Finally `expect.poll` reads `GET /api/audit` until the `PUT /api/customers/cus_002` entry with status 200 is there.

## Commands on camera

```sh
npx playwright test audit.spec.ts
npx playwright test audit.spec.ts --ui
```

Real result on 2026-12-12, `python3 course/tools/verify-lesson.py` (chromium, fresh Orderly): `1 passed (1.0s)`, VERIFY PASS.

## Deliberate failure

None. The outline's "same check failing against the buggy build" is not shown here. Orderly has had the buggy build
since 2026-12-13 (`?build=buggy` or the `x-orderly-build: buggy` header, app/README.md "The buggy build", commit 2d25e78); this lesson was written before it.

## VERIFY

- Resolved (outline VERIFY): the audit log is exposed by API only: `GET /api/audit` (admin), `{ items: [{ id, at,
  userId, method, path, status }], total }`, newest first, one entry for every mutating `/api` call
  (app/server/CONTRACT-NOTES.md; real call 2026-12-12). There is no audit log page in the UI yet.
- Resolved: `expect.poll` (research/01, assertions: timeout 5 s by default); `page.request` shares cookies with the
  page (research/01, API testing).
- Resolved: names from an accessibility snapshot of `/customers/cus_002/edit`: textbox "Company", button "Save";
  toast "Customer saved" in a `role="status"` region (app/SPEC.md).
- Open: a buggy-build failure for this check (the buggy build exists now; whether its planted defects touch the
  audit log is not checked here).
