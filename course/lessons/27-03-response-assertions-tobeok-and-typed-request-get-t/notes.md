# 27.3 Response assertions, `toBeOK` and typed `request.get<T>()`

- **Type:** demo
- **Code:** `customer.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Every part of an answer: `toBeOK()`, then the exact `status()`, the `content-type` and `etag` headers from
`headers()`, and fields of `await response.json()` with `toMatchObject`. A list is checked with
`toContainEqual(expect.objectContaining({...}))`. A typed call, `request.get<CustomerList>()`, types `json()`, so
`customer.status` is known to the editor and a misspelt field fails the type check. A type is not proof of the
shape at run time, which is why the values are still asserted. Last, `not.toBeOK()` on a refused call. The
`beforeEach` login also put a session cookie into the `request` fixture's context, so the refusal sends a wrong
bearer token (a bearer token wins over the cookie in Orderly).

## Commands on camera

```sh
npx playwright test customer.spec.ts
```

Real result on 2026-12-12, `python3 course/tools/verify-lesson.py` (chromium, fresh Orderly): `4 passed (769ms)`, VERIFY PASS.

## Deliberate failure

Edit `customer.spec.ts` (do not commit it), then run `npx playwright test customer.spec.ts -g "status, headers"`:

- old text: `    company: 'Bluefern Supply',`
- new text: `    company: 'Bluefern Supplies',`

Real output on 2026-12-12 (against a second Orderly on another port, same seed):

```text
    Error: expect(received).toMatchObject(expected)

    - Expected  - 1
    + Received  + 1

      Object {
    -   "company": "Bluefern Supplies",
    +   "company": "Bluefern Supply",
        "country": "US",
        "id": "cus_001",
        "name": "Avery Abbot",
      }
```

## VERIFY

- Resolved (outline VERIFY): release notes 1.63: "apiRequestContext.get() and other request methods accept a type
  argument that types the response `json()`"; the 1.66.0 types declare `get<T = any>(...): Promise<APIResponse<T>>`
  and `json(): Promise<T>`.
- Resolved: https://playwright.dev/docs/api/class-apiresponseassertions: `toBeOK` "Ensures the response status code
  is within `200..299` range"; `not` makes the opposite check.
- Resolved: `headers()`, `status()`, `json()` on https://playwright.dev/docs/api/class-apiresponse.
- Resolved: Orderly's `GET /api/customers/cus_001` answers `content-type: application/json` and `etag: "1"`;
  12 customers have status `lead` (real calls; CONTRACT-NOTES seed facts).
