# 28.6 Test data builders with Faker, and cleanup

- **Type:** demo
- **Code:** `package.json`
- **Playwright:** 1.66.0

NOT DONE (2026-12-12). No lesson code exists yet. `package.json` is named only because `@faker-js/faker` is missing
from it; it is not code for this lecture.

## What it demonstrates

Planned: a customer builder with `@faker-js/faker` defaults and overrides, a seeded Faker for repeatable values,
a fixture that creates data through `POST /api/customers` and deletes it after `use`, `POST /api/test/reset` as
the broad option, one workspace per worker, and a parallel run with no collisions.

## Commands on camera

None yet. Nothing was run.

## Deliberate failure

None.

## VERIFY

- Resolved: Orderly's cleanup endpoints exist (app/README.md "Test endpoints", and the real
  `GET /api/openapi.json` on 2026-12-12): `POST /api/test/reset` (any role, reseeds the caller's workspace),
  `POST /api/test/workspaces` (fresh workspace), `DELETE /api/test/workspace`.
- Resolved: the outline's `POST /api/test/seed` (named scenarios) does not exist in Orderly; it is not in the
  OpenAPI document. Leave it out or have it built.
- Open (why not done): `@faker-js/faker` (10.6.0 per research/04-integrations.md section 9) is not installed in
  the course repository, and lesson authors may not edit `package.json`. Needed: the owner adds
  `@faker-js/faker@10.6.0` to `devDependencies`; then confirm its seeding call in Faker's own docs and write the
  lesson. Lecture 19.4 already has a builder without Faker (`customer-builder.ts`) to build on.
