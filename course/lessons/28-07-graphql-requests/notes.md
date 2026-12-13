# 28.7 GraphQL requests

- **Type:** demo
- **Code:** `graphql.spec.ts`, `graphql.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Orderly's GraphQL endpoint `POST /api/graphql` serves the same data as the REST API. `graphql.ts` is a small helper:
`request.post('/api/graphql', { headers, data: { query, variables } })`, returning the status and the JSON body.
Each test starts on a fresh workspace (`POST /api/test/workspaces`) and uses its admin token. The tests: a query with
a variable, asserting `errors` is undefined and the `data` part; a mutation (`updateCustomerStatus`) whose change
the REST API reads back; and an invalid query (`nickname` is not a field) that answers status 200 with no `data`
and an `errors` list whose message is `Cannot query field "nickname" on type "Customer".`

## Commands on camera

```sh
npx playwright test course/lessons/28-07-graphql-requests
```

Real result on 2026-12-13 (chromium; Orderly from this commit on a free port, because port 4100 was held by
another process):

```text
  ✓  1 [chromium] › …/graphql.spec.ts:12:1 › query customers with variables (43ms)
  ✓  2 [chromium] › …/graphql.spec.ts:28:1 › a mutation changes the same data (31ms)
  ✓  3 [chromium] › …/graphql.spec.ts:48:1 › an invalid query still answers 200 (29ms)

  3 passed (342ms)
```

## Deliberate failure

None.

## VERIFY

- Resolved: Orderly's endpoint, schema (`GET /api/graphql/schema`) and error behaviour: `app/SPEC.md` ("Built"
  section) and `app/server/test/features.test.ts`. An invalid query answers 200 with `errors`; no session is 401.
- Resolved: https://playwright.dev/docs/api-testing via research/01-playwright-docs.md: `request.post(url,
  { data })` sends JSON; `response.status()`, `response.json()`.
- Open: UI mode and the DevTools Payload tab from the outline's "Real on screen" are not part of the recorded run.
