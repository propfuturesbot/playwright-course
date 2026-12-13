# 26.4 Reading Orderly's OpenAPI page, and what an API test proves

- **Type:** demo
- **Code:** `contract.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

The contract first: `/api/docs` (Swagger-style page) and the raw `/api/openapi.json`, then the same contract read
by a test. The first test loads the document and checks the customers list endpoint: its query parameters and its
three documented responses (200, 401, 422). The second sends the call Swagger UI tried, once, with the `request`
fixture (a preview of section 27). The third proves a rule the UI hides: a page size of 11, which the page-size
select never offers, is refused with 422 and an exact error body. No browser window opens; the run takes
milliseconds.

## Commands on camera

```sh
npx playwright test contract.spec.ts
```

Real result on 2026-12-12, `python3 course/tools/verify-lesson.py` (chromium, fresh Orderly): `3 passed (705ms)`,
VERIFY PASS. TODO(recording): Swagger UI at `/api/docs` and the raw document in the browser.

## Deliberate failure

None.

## VERIFY

- Resolved: a real `GET /api/openapi.json` on 2026-12-12: `"openapi": "3.1.0"`, `paths["/api/customers"].get`
  has parameters `page`, `pageSize` (enum 10, 25, 50), `sort`, `order`, `q`, `status`, `tier`, `country` and
  responses `200`, `401`, `422`; security schemes `bearerAuth` and `cookieAuth`. `/api/docs` answers 200 HTML.
- Resolved: the 422 body (`validation_error`, `fields.pageSize` "Page size must be 10, 25 or 50.") from a real
  call; `app/server/CONTRACT-NOTES.md` agrees.
- Resolved: https://playwright.dev/docs/api-testing via research/01-playwright-docs.md: the built-in `request`
  fixture, `request.get`/`request.post`, `expect(response).toBeOK()`; `params` and per-call `headers` are
  APIRequestContext options (confirmed on https://playwright.dev/docs/api/class-apirequestcontext, 2026-12-12).
- Open: the Swagger UI clicks (open the endpoint, "Try it out") are recorded by a person.
