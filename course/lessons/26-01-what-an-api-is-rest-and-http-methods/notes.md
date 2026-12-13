# 26.1 What an API is: REST and HTTP methods

- **Type:** demo
- **Code:** `methods.spec.ts`
- **Playwright:** 1.66.0

Added 2026-12-13 (owner rule: every lecture shows real code and a real run).

## What it demonstrates

Orderly's customers resource, one HTTP method at a time, from Playwright's `request` fixture with a fresh workspace's
admin token. GET `/api/customers` (page 1, page size 10, sorted by name) reads the list: 200, total 60. POST creates
Noor Haddad: 201 and a new id. PUT `/api/customers/<id>` with only a new email, sent twice: 200 both times, the
name stays Noor Haddad (Orderly's PUT changes only the fields you send) and the second PUT leaves the same result.
PATCH on the same address: 404 (no PATCH route in Orderly's contract). DELETE: 200. GET after DELETE: 404.

## Commands on camera

```sh
npx playwright test course/lessons/26-01-what-an-api-is-rest-and-http-methods --project=chromium --workers=1
```

Real result on 2026-12-13 (macOS, Orderly on port 4100, paths shortened):

```text
Running 1 test using 1 worker
GET list: 200 total 60
POST: 201 cus_061
PUT #1: 200 Noor Haddad noor.h@example.test
PUT #2: 200 Noor Haddad noor.h@example.test
PATCH: 404
DELETE: 200
GET after DELETE: 404
  ✓  1 [chromium] › …/methods.spec.ts:5:1 › the customers resource, method by method (50ms)
  1 passed (357ms)
```

## Deliberate failure

None.

## VERIFY

- Resolved: `/api/openapi.json` paths: `/api/customers` get, post; `/api/customers/{id}` get, put, delete; no
  patch (read 2026-12-13). PATCH 404 also in lesson 27-02.
- Resolved: `request.get/post/put/patch/delete`: https://playwright.dev/docs/api-testing
- Open: nothing.
