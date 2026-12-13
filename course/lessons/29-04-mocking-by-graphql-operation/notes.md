# 29.4 Mocking by GraphQL operation

- **Type:** demo
- **Code:** `app/SPEC.md`
- **Playwright:** 1.66.0

NOT DONE (2026-12-12). No lesson code exists yet. `app/SPEC.md` is named only because it is where the missing
feature is listed ("Later slices": "GraphQL endpoint"); it is not code for this lecture.

## What it demonstrates

Planned: on an Orderly page that reads through GraphQL, `page.route` on the GraphQL endpoint reads the operation
with `route.request().postDataJSON()`, answers the customers query with `route.fulfill({ json })` (an empty list,
to check the empty state) and lets every other operation through with `route.fallback()`.

## Commands on camera

None yet. Nothing was run.

## Deliberate failure

None.

## VERIFY

- Resolved: `postDataJSON` is listed for the Request class and `fallback` / `fulfill` for the Route class in
  research/01-playwright-docs.md (API class list).
- Open (why not done): Orderly has no GraphQL endpoint and no page that reads through GraphQL (real
  `GET /api/openapi.json` on 2026-12-12; no GraphQL code in `app/server/src` or `app/web/src`; `app/SPEC.md` lists
  it under later slices). Both must be built, with their operation names, before this lecture can be written.
