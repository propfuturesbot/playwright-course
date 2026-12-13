# 28.7 GraphQL requests

- **Type:** demo
- **Code:** `app/SPEC.md`
- **Playwright:** 1.66.0

NOT DONE (2026-12-12). No lesson code exists yet. `app/SPEC.md` is named only because it is where the missing
feature is listed ("Later slices": "GraphQL endpoint"); it is not code for this lecture.

## What it demonstrates

Planned: GraphQL queries and a mutation sent with `request.post` and `data: { query, variables }`, asserting the
`data` part, then an invalid query whose answer has a success status and an `errors` part; a small helper taking
query and variables.

## Commands on camera

None yet. Nothing was run.

## Deliberate failure

None.

## VERIFY

- Resolved: Orderly has no GraphQL endpoint today. The real `GET /api/openapi.json` (2026-12-12) lists no GraphQL
  path, `app/server/src` has no GraphQL code (searched for "graphql"), and `app/SPEC.md` lists "GraphQL endpoint"
  under later slices. The outline's own VERIFY says the path, schema and error behaviour "come from the app once
  built".
- Open (why not done): the endpoint must be built in Orderly first (path, schema, and its error behaviour for an
  invalid query).
