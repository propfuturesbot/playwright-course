# 28.6 Test data builders with Faker, and cleanup

- **Type:** demo
- **Code:** `customer-builder.ts`, `data-test.ts`, `customers.spec.ts`, `parallel.config.ts`
- **Playwright:** 1.66.0

## What it demonstrates

- `customer-builder.ts`: `buildCustomer(overrides)` returns a valid customer from `@faker-js/faker` 10.6.0 (a
  pinned devDependency): `faker.person.fullName()`, `faker.internet.email({ provider: 'example.test' })`,
  `faker.phone.number({ style: 'international' })`, `faker.company.name()`, `faker.location.countryCode()`,
  tier `standard`; overrides replace only the fields given.
- `data-test.ts`: a worker-scoped `workspace` fixture (one fresh Orderly workspace per worker through
  `POST /api/test/workspaces`, deleted afterwards with `DELETE /api/test/workspace`, the broad clean-up), and a
  test-scoped `newCustomer` fixture that creates customers with `POST /api/customers` and deletes each one it
  created after `use` (the narrow clean-up).
- `customers.spec.ts`: a built customer appears in the customers table (search); an override (`tier: 'gold'`)
  changes only that field; `faker.seed(2026)` twice gives the same customer; and every test starts from the seed
  (`total` 60, the seeded count, app/README.md "Test endpoints").
- `parallel.config.ts`: `fullyParallel: true`, `workers: 4`.

`POST /api/test/reset` (puts the caller's workspace back to the seed) is the other broad option (app/README.md);
it is not called here. The outline's `POST /api/test/seed` does not exist in Orderly.

## Commands on camera

```sh
npx playwright test -c course/lessons/28-06-test-data-builders-with-faker-and-cleanup/parallel.config.ts
```

Real results on 2026-12-13 (fresh Orderly, seed 2026-01-15): `4 passed` with one worker; with
`parallel.config.ts` and `--repeat-each 3`, 12 tests on 4 workers, `12 passed`.

## Deliberate failure

None.

## VERIFY

- Resolved: `@faker-js/faker` 10.6.0 (research/04-integrations.md section 9, and npm on 2026-12-13); its seeding
  call is `faker.seed(number)`, proved by the seeded test.
- Resolved: Orderly's test endpoints (app/README.md "Test endpoints" and the OpenAPI document).
- Not shown: Testcontainers (needs Docker on the runner).
