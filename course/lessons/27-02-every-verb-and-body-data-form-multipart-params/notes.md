# 27.2 Every verb and body: `data`, `form`, `multipart`, `params`

- **Type:** demo
- **Code:** `verbs.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Each test gets a fresh workspace and sends its admin token as a per-call `headers` option. `data` sends JSON and
creates a customer (201 and a `Location` header). `form` sends the same fields URL-encoded, and Orderly refuses it
with 415: the "wrong packaging" mistake the lecture warns about, because Orderly's contract takes JSON. `multipart`
uploads a file to the customer's attachments. `params` builds the query string for page, size and sort. `put`
changes one field, `delete` removes the customer, and a `get` proves it is gone. `patch` returns 404, because
Orderly's contract has no PATCH route (its PUT changes only the fields sent).

## Commands on camera

```sh
npx playwright test verbs.spec.ts
npx playwright test verbs.spec.ts --ui
```

Real result on 2026-12-12, `python3 course/tools/verify-lesson.py` (chromium, fresh Orderly): `6 passed (824ms)`, VERIFY PASS.
TODO(recording): UI mode Network tab.

## Deliberate failure

None.

## VERIFY

- Resolved (outline VERIFY): on https://playwright.dev/docs/api/class-apirequestcontext (2026-12-12) and in the
  1.66.0 type definitions: `form` "serialized as html form using `application/x-www-form-urlencoded`";
  `multipart` "serialized as html form using `multipart/form-data`", file values as a `ReadStream` or
  `{ name, mimeType, buffer }`; `params` takes an object, `URLSearchParams` or a string.
- Resolved: release notes 1.65 (https://playwright.dev/docs/release-notes): `params` values "are now appended to
  the query that the URL already has, instead of replacing it". Not shown in code (our URLs have no query).
- Resolved: Orderly answers 415 `unsupported_media_type` to a form body, 201 with `Location: /api/customers/cus_061`
  on create, 201 `{ items, total }` for a `files` multipart part, 404 for PATCH (real calls, 2026-12-12;
  app/server/CONTRACT-NOTES.md). The outline's "sign in with `form`" is not possible: `/api/auth/login` also
  answers 415 to a form.
- Open: the UI mode Network tab reading is recorded by a person.
