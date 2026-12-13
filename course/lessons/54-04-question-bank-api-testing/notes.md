# 54.4 Question bank: API testing

- **Type:** interview
- **Code:** `answers.spec.ts`
- **Playwright:** 1.66.0

Added 2026-12-13 (owner rule: every lecture shows real code and a real run).

## What it demonstrates

Four tests on Orderly's REST API, each in a fresh workspace made through the `request` fixture (no browser for the
API-only tests). Negative cases for `POST /api/customers`: no name 422, a valid create 201, the same again 409, no
token 401, a viewer 403, logged as one line. Optimistic locking: read `cus_002` and its ETag, save with `If-Match`
(200), save again with the same stale ETag (412), and the stored tier is still the first save's. `params` (1.65):
a URL that already has `?tier=gold` plus `params: { status: 'active' }` keeps both, and the logged URL shows it; the
body is typed as `CustomerList`, and the values are still asserted, since a type is no runtime proof. Hybrid: log in
with `page.request`, and the page shares the cookie, so `/customers` opens signed in.

## Commands on camera

```sh
npx playwright test course/lessons/54-04-question-bank-api-testing
```

Real result:

```text
Running 4 tests using 1 worker
no name, ok, again, no token, viewer: 422,201,409,401,403
  ✓  1 [chromium] › answers.spec.ts:18:1 › negative cases for create (51ms)
  ✓  2 [chromium] › answers.spec.ts:35:1 › If-Match: a stale save is refused (37ms)
http://localhost:4100/api/customers?tier=gold&status=active
  ✓  3 [chromium] › answers.spec.ts:51:1 › params are added to the query (30ms)
  ✓  4 [chromium] › answers.spec.ts:68:1 › hybrid: log in by API, check the UI (137ms)
  4 passed (1.0s)
```

Run on 2026-12-13 on the Mac with the same settings the recording worker uses (testDir = this folder, chromium, 1 worker, no retries, video on, slowMo 500) against a fresh Orderly (in-memory database, seed 2026-01-15) started on a scratch port, because the shared Orderly on port 4100 was being restarted by other runs at the time. Earlier the same day the tests also passed with `npx playwright test <folder> --project=chromium --workers=1` against port 4100.

## Deliberate failure

None.

## VERIFY

- Resolved: status codes and the 412 flow match 28.2 and 28.3; params appended, not replaced (27.2), shown by the
  logged URL. (The output above is the port 4100 run; the scratch-port run logged the same with port 4199.)
- Open: schema validation, route limits and GraphQL mocking are answered in the film only.
