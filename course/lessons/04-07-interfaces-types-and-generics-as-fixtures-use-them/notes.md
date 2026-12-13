# 4.7 Interfaces, types and generics, as fixtures use them

- **Type:** demo
- **Code:** `customer.ts`, `fixtures.ts`, `customer.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

`customer.ts` writes down the agreed shape of an Orderly customer as an `interface Customer` (with union types
for `status` and `tier`) and a type alias `CustomerFixtures`. `fixtures.ts` is a first look at what Part 2 builds:
`base.extend<CustomerFixtures>(...)`, where the angle brackets tell TypeScript which fixture the new `test` adds
and what type it has. `customer.spec.ts` asks for that fixture, checks the customer from `GET
/api/customers/cus_001` against an object typed `Customer`, and checks that the detail page shows the same name
and email. An object with a box missing is refused by `tsc`.

## Commands on camera

```sh
npx playwright test course/lessons/04-07-interfaces-types-and-generics-as-fixtures-use-them
npx tsc -p tsconfig.json --noEmit
```

Real result on 2026-12-12 (chromium, `python3 course/tools/verify-lesson.py`, which also ran the type check):

```text
  ✓  1 [chromium] › course/lessons/04-07-interfaces-types-and-generics-as-fixtures-use-them/customer.spec.ts:14:1 › the API customer fits the shape and the page (152ms)

  1 passed (887ms)

VERIFY PASS
```

## Deliberate failure

A form with a box missing. Edit `customer.spec.ts` (do not commit it): delete the line
`  email: 'avery.abbot@example.test',` from the `expected` object.

Real output of `npx tsc -p tsconfig.json --noEmit` on 2026-12-12 (a copy named `tmp-broken.spec.ts` in this
folder, then deleted):

```text
course/lessons/04-07-interfaces-types-and-generics-as-fixtures-use-them/tmp-broken.spec.ts(5,7): error TS2741: Property 'email' is missing in type '{ id: string; name: string; company: string; status: "active"; tier: "standard"; }' but required in type 'Customer'.
```

## VERIFY

- Resolved: the customer fields from the running API (`GET /api/customers/cus_001`, 2026-12-12): `id`, `name`
  "Avery Abbot", `email` "avery.abbot@example.test", `company` "Bluefern Supply", `status` "active", `tier`
  "standard" (plus `phone`, `country`, `notes`, `newsletter`, `createdAt`, `updatedAt`, `version`, which the
  interface leaves out). Allowed values of `status` and `tier` from app/SPEC.md (data model).
- Resolved: `base.extend<MyFixtures>({ todoPage: async ({ page }, use) => { ...; await use(todoPage); ... } })`
  and re-exporting `expect` (research/01, fixtures page).
- Resolved (found by a real type check): `toMatchObject(expected)` with `expected` typed as an interface fails
  `tsc` with "Argument of type 'Customer' is not assignable to parameter of type 'unknown[] |
  Record<string, unknown>'", because an interface has no index signature. The test spreads it into a plain
  object (`{ ...expected }`). Explain this in one sentence on camera, or skip it.
- Resolved: `npx eslint course/lessons/04-07-interfaces-types-and-generics-as-fixtures-use-them` is clean.
- TODO(recording): DevTools Network on `/customers/1` per the outline (the real id is `/customers/cus_001`);
  https://playwright.dev/docs/test-fixtures at its section on creating a fixture.
