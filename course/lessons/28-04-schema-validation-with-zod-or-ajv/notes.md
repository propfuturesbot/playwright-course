# 28.4 Schema validation with Zod or ajv

- **Type:** demo
- **Code:** `package.json`
- **Playwright:** 1.66.0

NOT DONE (2026-12-12). No lesson code exists yet. `package.json` is named only because the two libraries this
lecture needs are missing from it; it is not code for this lecture.

## What it demonstrates

Planned: Orderly's customer response checked against `/api/openapi.json` with `ajv`, the same check as a
hand-written `zod` schema, one of them wrapped in a custom matcher, and a planted contract break that fails with
the path of the wrong field.

## Commands on camera

None yet. Nothing was run.

## Deliberate failure

None.

## VERIFY

- Resolved: research/04-integrations.md section 9 names `zod` 4.6.7 and `ajv` 8.20.0 (Zod 3 examples need changes).
- Resolved: Orderly's document is OpenAPI 3.1.0 (`"openapi": "3.1.0"` from a real `GET /api/openapi.json` on
  2026-12-12) and has a `Customer` schema under `components.schemas`.
- Open (why not done): neither library is a dependency of the course repository. `node_modules/ajv` is 6.15.0,
  pulled in by ESLint (`npm ls ajv`), and `zod` exists only inside `app/node_modules` (4.6.7, the app's own
  dependency, not resolvable from `course/lessons`). Lesson authors may not edit `package.json`. Needed: the owner
  adds `zod@4.6.7`, `ajv@8.20.0` (and, for OpenAPI 3.1's JSON Schema 2020-12, ajv's 2020 build or
  `ajv-formats`; how ajv reads an OpenAPI 3.1 document must then be proved on the real document) to
  `devDependencies`.
