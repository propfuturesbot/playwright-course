# 28.4 Schema validation with Zod or ajv

- **Type:** demo
- **Code:** `customer-schema.ts`, `customer-contract.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Checking a whole response against the contract in one assertion, with `zod` 4.6.7 (a pinned devDependency).
`customer-schema.ts` writes Orderly's `Customer` and `CustomerList` by hand from the schemas of the same names in
`/api/openapi.json` (OpenAPI 3.1.0; every Customer field is required there), with Zod 4's top-level formats:
`z.email()`, `z.iso.datetime()`, `z.int()`. `customer-contract.spec.ts` adds a custom matcher with
`expect.extend`, `toMatchSchema`, that runs `safeParse` and, on failure, prints `z.prettifyError`, which names the
path of every wrong field. Tests: `cus_002` matches `Customer`; the first page of `GET /api/customers` matches
`CustomerList`; a copy of the customer with `email` renamed to `emailAddress` fails `safeParse` with the path
`['email']`.

Only the zod half of the outline is here: `ajv` is not a dependency (`node_modules/ajv` is ESLint's 6.15.0).

## Commands on camera

```sh
npx playwright test course/lessons/28-04-schema-validation-with-zod-or-ajv
```

Real result on 2026-12-13 (fresh Orderly, seed 2026-01-15): `3 passed`. While writing the list test, a first
version read `data` from the list body and failed with `Error: ✖ Invalid input: expected array, received
undefined`: the list's array is called `items` (CustomerList in the OpenAPI document).

## Deliberate failure

In the renamed-field test, assert the renamed copy with the matcher, `expect(renamed).toMatchSchema(Customer);`.
Real output on 2026-12-13:

```text
Error: ✖ Invalid input: expected string, received undefined
  → at email
```

## VERIFY

- Resolved: research/04-integrations.md section 9 names `zod` 4.6.7 (Zod 3 examples need changes); 4.6.7 is the
  version on npm on 2026-12-13.
- Resolved: Orderly's document is OpenAPI 3.1.0 with `Customer` and `CustomerList` under `components.schemas`
  (real `GET /api/openapi.json`, 2026-12-13).
- Open: the `ajv` half (validating against the OpenAPI document itself) needs `ajv` 8 added to the repository.
