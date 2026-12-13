# 28.3 Concurrency rules: ETag, If-Match and the idempotency key

- **Type:** demo
- **Code:** `etag.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Lost-update protection on a customer. The test reads `cus_002` and its `ETag` (`"1"`). The first save sends
`If-Match: "1"` and is accepted; the answer carries the new `ETag`, `"2"`. The second save still sends `"1"`, the
stale version, and is refused with 412 `precondition_failed`. A final read proves the first save was not
overwritten. The idempotency-key half of the lecture is not in the code: Orderly has no idempotency key (see
VERIFY).

## Commands on camera

```sh
npx playwright test etag.spec.ts
npx playwright test etag.spec.ts --ui
```

Real result on 2026-12-12, `python3 course/tools/verify-lesson.py` (chromium, fresh Orderly): `1 passed (733ms)`, VERIFY PASS.

## Deliberate failure

None.

## VERIFY

- Resolved (outline VERIFY): the status for a stale `If-Match` is 412 `precondition_failed` ("This customer was
  changed by someone else. Reload and try again."); `GET` and `PUT` send `ETag: "<version>"` (real calls,
  2026-12-12; app/server/CONTRACT-NOTES.md "Customers").
- Resolved: per-call `headers` on `request.put` (https://playwright.dev/docs/api/class-apirequestcontext).
- Open (idempotency key): Orderly does not support an idempotency key. No header of that kind exists in
  `app/server/src` (searched "idempot"), `app/SPEC.md` or the OpenAPI document. research/03-demo-app.md planned
  one. Until it is built, the "send the same create twice with one key and assert a single record" part cannot be
  shown; the header name and its answers must come from the built app.
