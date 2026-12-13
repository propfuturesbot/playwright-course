# 33.10 Data builders

- **Type:** demo
- **Code:** `customer-builder.ts`, `builders.spec.ts`
- **Playwright:** 1.66.0

Added 2026-12-13 (owner rule: every lecture shows real code and a real run).

## What it demonstrates

A customer builder for Orderly. `aCustomer(overrides)` returns a valid customer (name, email, country US, tier
standard); the name and email are unique per test and per run, made from the end of the test's id plus the time,
and the builder logs the values it built. A test overrides only the field it cares about:
`aCustomer({ tier: 'gold' })`. `aCustomerWithInvalidEmail()` is the one named variant, valid but for the email.
`createCustomer()` sends the same data to `POST /api/customers` for setup. The UI test creates a gold customer by
API and finds its row, showing Gold, on `/customers`; the API test sends the invalid variant and gets 422 with the
field message "Enter a valid email address."

## Commands on camera

```sh
npx playwright test course/lessons/33-10-data-builders --project=chromium --workers=1
```

Real result on 2026-12-13 (macOS, Orderly on a private port with the same seed, one worker, chromium):

```text
Running 2 tests using 1 worker

built: Customer d30526-1797178775569 <customer.d30526-1797178775569@example.test>
  ✓  1 [chromium] › …/builders.spec.ts:10:1 › a gold customer shows in the list (971ms)
built: Customer 710429-1797178776519 <not-an-email>
  ✓  2 [chromium] › …/builders.spec.ts:31:1 › an invalid email is refused with 422 (40ms)

  2 passed (1.3s)
```

The time part of each name changes every run; the test-id part stays the same for the same test.

## Deliberate failure

None.

## VERIFY

- Resolved: the 422 body `{"error":{"code":"validation_error","message":"Validation failed.","fields":{"email":
  "Enter a valid email address."}}}` (real call, 2026-12-13); the create schema
  (`app/server/src/schemas.ts`, `CustomerCreateSchema`).
- Resolved: `testInfo.testId` (https://playwright.dev/docs/api/class-testinfo).
- Open: the outline's Faker builder with a seed: `@faker-js/faker` is not a dependency of this repository, so this
  builder uses the test id plus the time and logs its values instead. The seeded Faker run is not shown.
