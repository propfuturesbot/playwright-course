# 2.3 HTTP basics: requests, responses, status codes and headers

- **Type:** demo
- **Code:** `round-trip.spec.ts`
- **Playwright:** 1.66.0

Added 2026-12-13 (owner rule: every lecture shows real code and a real run).

## What it demonstrates

Three HTTP exchanges with Orderly's API through Playwright's `request` fixture, printed so each part can be read.
A fresh workspace (`POST /api/test/workspaces`) gives an admin token, sent as the `Authorization: Bearer` request
header. GET `/api/customers?page=1&pageSize=10`: `200 OK`, `content-type: application/json`, a JSON body with 10
items and total 60, the first being Avery Abbot. POST `/api/customers` with an empty JSON body: `422 Unprocessable
Entity` and the error body names both fields ("Name is required.", "Email is required."). GET without the header:
`401 Unauthorized`.

## Commands on camera

```sh
npx playwright test course/lessons/02-03-http-basics-requests-responses-status-codes-and-headers --project=chromium --workers=1
```

Real result on 2026-12-13 (macOS, Orderly on port 4100, paths shortened):

```text
Running 3 tests using 1 worker
GET http://localhost:4100/api/customers?page=1&pageSize=10
200 OK
content-type: application/json
items: 10 total: 60
  ✓  1 [chromium] › …/round-trip.spec.ts:13:1 › GET the customer list: 200 OK (40ms)
POST http://localhost:4100/api/customers
422 Unprocessable Entity
{ name: 'Name is required.', email: 'Email is required.' }
  ✓  2 [chromium] › …/round-trip.spec.ts:30:1 › POST an empty customer: 422 (32ms)
401 Unauthorized
  ✓  3 [chromium] › …/round-trip.spec.ts:47:1 › GET without the header: 401 (30ms)
  3 passed (399ms)
```

## Deliberate failure

None (the 422 and 401 are the expected answers, asserted).

## VERIFY

- Resolved: `GET /api/customers` page sizes 10, 25 or 50 (a 3 gives 422 "Page size must be 10, 25 or 50.");
  workspace seed has 60 customers (curl and the run above, 2026-12-13).
- Resolved: `APIResponse.status()`, `statusText()`, `headers()`, `url()`, `json()`:
  https://playwright.dev/docs/api/class-apiresponse
- Open: nothing.
