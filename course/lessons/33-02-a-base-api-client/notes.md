# 33.2 A base API client

- **Type:** demo
- **Code:** `api/api-client.ts`, `api-client.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

The bottom of the framework's API layer: `ApiClient` wraps one `APIRequestContext` made with
`request.newContext()`, setting `baseURL` and the bearer token (`extraHTTPHeaders`) once. Every call returns the
same shape, `{ status, body }`, so a test never repeats headers or JSON parsing, and still sees the status code: the
second test checks a 422 on purpose. The token comes from a fresh Orderly workspace (`POST /api/test/workspaces`);
`/api/me` proves it is sent on every call.

## Commands on camera

```sh
npx playwright test api-client.spec.ts
npx playwright test api-client.spec.ts --trace on
npx playwright show-report
```

Real result of the first command on 2026-12-12 (through `course/tools/verify-lesson.py`, chromium, fresh Orderly):

```text
Running 3 tests using 3 workers

  ✓  1 [chromium] › …/api-client.spec.ts:25:1 › the health endpoint answers ok (52ms)
  ✓  2 [chromium] › …/api-client.spec.ts:32:1 › a customer without an email is a 422 (71ms)
  ✓  3 [chromium] › …/api-client.spec.ts:42:1 › the token is sent on every call (89ms)

  3 passed (781ms)
```

## Deliberate failure

None.

## VERIFY

- Resolved: `request.newContext({ baseURL, extraHTTPHeaders })` from `@playwright/test`, `dispose()`, and the
  `request` fixture are on https://playwright.dev/docs/api-testing (research/01 "API testing").
- Resolved: Orderly's shapes from `app/server/CONTRACT-NOTES.md` and the real run: `GET /api/health` answers
  `{ status: "ok", version }`; `POST /api/customers` without `email` answers 422 with
  `error.code = "validation_error"` and `error.fields.email`; `GET /api/me` answers `{ user, workspace }`;
  `Authorization: Bearer <token>` works on every endpoint.
- Resolved: the client takes `baseURL` from the `baseURL` fixture (the repo config's `use.baseURL`), not from a
  literal, so it follows the config.
- Resolved: the calls of the client's own context are in the trace. A real run on 2026-12-12 with `--trace on`
  (3 passed) left one trace per test whose network log holds `/api/test/workspaces` plus `/api/health`,
  `/api/customers` or `/api/me`.
- Open: the outline's UML class diagram is drawn from `api/api-client.ts` at recording time.
