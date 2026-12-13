# 51.3 The agent writes API tests from the OpenAPI document

- **Type:** demo
- **Code:** `prompt.md`, `customers-client.ts`, `fixtures.ts`, `customers-api.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

The agent is pointed at Orderly's contract, `/api/openapi.json`, and told to reuse the existing client
(`customers-client.ts`) and fixture (`fixtures.ts`, a manager's bearer token in a fresh workspace). The prompt asks
for the error cases the contract lists, because agents tend to stop at the 200 path. `customers-api.spec.ts` is
the expected end state: paging and case-insensitive sorting, a page past the end, 422 for a page size the
contract does not allow, 409 `duplicate_email`, 422 with the missing field named, 412 `precondition_failed` for a
stale `If-Match`, and one test that reads the contract itself to show those statuses are listed there.

## Commands on camera

```sh
npx playwright test course/lessons/51-03-the-agent-writes-api-tests-from-the-openapi-document --project=chromium
npx playwright show-report
python3 course/tools/verify-lesson.py course/lessons/51-03-the-agent-writes-api-tests-from-the-openapi-document
```

Real result on 2026-12-12 (`verify-lesson.py`): `7 passed (842ms)` and `VERIFY PASS`. The HTML report was not
opened here (needs a person at the browser).

## Deliberate failure

None.

## VERIFY

- Resolved: every path, parameter and status comes from the built app's `/api/openapi.json` (own Orderly on port
  4174, 2026-12-12): `GET /api/customers` with `page` (pattern `^[1-9]\d{0,6}$`), `pageSize` (enum 10, 25, 50),
  `sort` (enum name, company, createdAt, status), `order` (asc, desc), responses 200, 401, 422;
  `POST /api/customers` 201, 401, 403, 409, 422; `PUT /api/customers/{id}` with header `if-match`, responses 200,
  401, 403, 404, 409, 412, 422.
- Resolved: behaviour and error texts from `server/CONTRACT-NOTES.md` and real calls: "Page size must be 10, 25
  or 50.", "Email is required.", `duplicate_email`, `precondition_failed`, `ETag: "1"` then `"2"` after one
  update, "Sorting ignores letter case", "A page past the end returns `items: []` with the real `total`".
- Resolved: `request.get(url, { params })`, `headers`, `response.headers()`, `playwright.request.newContext`
  per https://playwright.dev/docs/api-testing.
- Open: Swagger UI. Orderly's `/api/docs` is a self-hosted docs page; check on recording day that it is the
  page to show. The repo has no separate "API project" yet; the run uses the chromium project. Switch to the
  framework's API project and client once that part exists.
- Open: the live agent session reading the document and writing the tests is recorded by a person; the
  narration follows what the agent really wrote, including any 200-only tests it produced first.
