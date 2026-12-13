# 29.4 Mocking by GraphQL operation

- **Type:** demo
- **Code:** `graphql-mock.spec.ts`, `mock-operation.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Orderly's "GraphQL directory" (`/playground/graphql`) reads everything through `POST /api/graphql` with three named
operations: `Viewer`, `DirectoryStats` and `Customers`. One URL for all of them, so the test's `page.route` reads
the body with `route.request().postDataJSON()` and decides by `operationName`: `Customers` is answered with
`route.fulfill({ json })` (an empty list), everything else goes on with `route.fallback()`. The page then shows its
empty state ("No customers found.", "0 customers found") while the stats and the signed-in user come from the real
server, and the test checks that exactly the three operations went through the route. `mock-operation.ts` moves
the same idea into a helper. Each test signs in as the viewer of a fresh workspace, so the real numbers are the seed.

## Commands on camera

```sh
npx playwright test course/lessons/29-04-mocking-by-graphql-operation
```

Real result on 2026-12-13 (chromium; Orderly from this commit on a free port, because port 4100 was held by
another process):

```text
  ✓  1 [chromium] › …/graphql-mock.spec.ts:12:1 › empty customers, everything else real (149ms)
  ✓  2 [chromium] › …/graphql-mock.spec.ts:42:1 › the same mock as a helper (154ms)

  2 passed (572ms)
```

## Deliberate failure

None.

## VERIFY

- Resolved: the page and its operation names: `app/web/src/pages/playground/Graphql.tsx`, `app/SPEC.md` ("Built").
- Resolved: `request.postDataJSON()`, `route.fulfill({ json })`, `route.fallback()` in research/01-playwright-docs.md
  and the 1.66 types; `fallback` passes the request to the next matching route handler or the network.
- Open: UI mode and the DevTools Payload tab from the outline's "Real on screen" are not part of the recorded run.
