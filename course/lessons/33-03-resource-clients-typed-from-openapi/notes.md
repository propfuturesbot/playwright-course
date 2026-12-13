# 33.3 Resource clients typed from OpenAPI

- **Type:** demo
- **Code:** `typed-clients.spec.ts`, `generate-types.ts`, `api-types.ts`, `customers-client.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Types come from Orderly's own OpenAPI document (`/api/openapi.json`, OpenAPI 3.1.0), not from memory.
`generate-types.ts` is a tiny generator written for this lesson (no OpenAPI generator package is installed in the
repo, and none is added): it turns the schemas `Customer`, `CustomerList` and `CustomerCreate` into TypeScript types
(`string`, `number`, `boolean`, enum unions, arrays, `$ref`, `?` for fields not in `required`). `api-types.ts` is
its committed output. `customers-client.ts` is the customers resource client: `list`, `create`, `findByName`; it
sends and returns, the tests assert. The spec checks that the committed types still match the live document,
uses the client against a fresh workspace, and then renames `name` to `fullName` in a copy of the document,
regenerates into a temporary `.drift/` folder next to a copy of the client, and runs `tsc` on it: the type check
fails with `Property 'name' does not exist on type 'Customer'` before any test of the client runs.

## Commands on camera

```sh
npx playwright test course/lessons/33-03-resource-clients-typed-from-openapi --project=chromium --workers=1
```

Real result on 2026-12-13 (macOS, Orderly with a fresh in-memory database), the worker-style config
(lesson folder, chromium, one worker):

```text
Running 3 tests using 1 worker
api-types.ts is in sync with /api/openapi.json
  ✓  1 [chromium] › …/typed-clients.spec.ts:13:1 › the types match the live document (26ms)
created cus_061, status active
  ✓  2 [chromium] › …/typed-clients.spec.ts:23:1 › the customers client, typed end to end (40ms)
error TS2339: Property 'name' does not exist on type 'Customer'.
  ✓  3 [chromium] › …/typed-clients.spec.ts:48:1 › a renamed field fails the type check (557ms)
  3 passed (909ms)
```

## Deliberate failure

The drift is made inside test 3 on a copy (the committed files never change); `tsc` reports TS2339 as above.

## VERIFY

- Resolved: Orderly's document at `/api/openapi.json` is OpenAPI 3.1.0; `Customer` has 13 required fields with
  `status` and `tier` enums; `GET /api/customers` takes the search as `q` and answers `CustomerList`
  (`items`, `page`, `pageSize`, `total`); `POST /api/customers` answers 201 with a `Customer`.
- Resolved: TypeScript 6.0.3 refuses file arguments while a `tsconfig.json` is present (TS5112) unless
  `--ignoreConfig` is passed; the spec passes it.
- Resolved: `npx eslint`, `npx tsc --noEmit` and the line-length rule pass for this folder.
- Open: a production generator (for example openapi-typescript) is named in the outline's VERIFY but not used
  here; say on camera that the generator is ours and small.
