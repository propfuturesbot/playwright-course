# 26.2 Status codes, headers and JSON

- **Type:** concept
- **Code:** `responses.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Reading a response like a letter: the status is the stamp, the headers are the label, the JSON is the letter.
Four API tests on a fresh workspace each: creating a customer is 201 with `content-type: application/json` and a
`location` header that points at the new record; a wrong token is 401 and a viewer creating a customer is 403;
a duplicate email (other letter case) is 409 `duplicate_email` and an unknown tier is 422 with an error body that
names the field; a single record carries an ETag (`"1"`).

## Commands on camera

```sh
npx playwright test course/lessons/26-02-status-codes-headers-and-json --project=chromium --workers=1
```

Real result on 2026-12-13 (macOS, the shared Orderly on port 4100):

```text
Running 4 tests using 1 worker

201 /api/customers/cus_061
  ✓  1 [chromium] › …/responses.spec.ts:16:1 › 201: the stamp, the label and the letter (44ms)
401 403
  ✓  2 [chromium] › …/responses.spec.ts:39:1 › 401 and 403: who are you, and are you allowed (34ms)
409 duplicate_email
  ✓  3 [chromium] › …/responses.spec.ts:55:1 › 409 and 422: the error letter names the field (34ms)
200 "1"
  ✓  4 [chromium] › …/responses.spec.ts:88:1 › a single record carries an ETag (30ms)

  4 passed (839ms)
```

## Deliberate failure

None.

## VERIFY

- Resolved: 201 with `location`, 403 for a viewer, 409 `duplicate_email`, 422 with field messages, the ETag `"1"`
  and `content-type: application/json` were all seen in this run and match 27.3 and 28.2.
  `status()`, `headers()` and `json()` are on playwright.dev/docs/api/class-apiresponse.
- Open: none.
