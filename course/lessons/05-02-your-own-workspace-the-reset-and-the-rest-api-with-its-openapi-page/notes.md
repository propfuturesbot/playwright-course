# 5.2 Your own workspace, the reset, and the REST API with its OpenAPI page

- **Type:** demo
- **Code:** `workspace-reset.spec.ts`, `openapi.spec.ts`, `app/README.md`
- **Playwright:** 1.66.0

## What it demonstrates

A hotel room of your own. `workspace-reset.spec.ts` signs up on `/signup` (Name, Work email, Password, Workspace
name, "I accept the terms"), lands in a new workspace with its own 60 seeded customers, deletes one (59 left),
calls `POST /api/test/reset` and sees all 60 again. The calls go through `page.request`, which sends the page's
session cookie (the UI's cookie session); API clients can send the login `token` as a bearer token instead.
`openapi.spec.ts` reads the machine document `/api/openapi.json` (OpenAPI 3.1.0, with `/api/customers` and
`/api/test/reset`) and the human page `/api/docs` built from it.

## Commands on camera

```sh
curl -s -X POST http://localhost:4100/api/test/workspaces
npx playwright test course/lessons/05-02-your-own-workspace-the-reset-and-the-rest-api-with-its-openapi-page
```

Real result of the tests on 2026-12-12 (chromium, `python3 course/tools/verify-lesson.py`):

```text
  ✓  2 [chromium] › …/openapi.spec.ts:3:1 › the OpenAPI document lists the endpoints (25ms)
  ✓  1 [chromium] › …/openapi.spec.ts:19:1 › the API docs page reads it (71ms)
  ✓  3 [chromium] › …/workspace-reset.spec.ts:4:1 › sign up, break the data, reset it (359ms)

  3 passed (1.1s)

VERIFY PASS
```

`curl -s -X POST .../api/test/workspaces` on 2026-12-12 (port 4188): a workspace
`{"id": "ws_b70fab51", "name": "Test Workspace b70fab51"}` and `users` `admin`, `manager`, `viewer`, each with
`email`, `id`, `name`, `password`, `role`, `token` (the id and name differ on every call).

Real answers seen on 2026-12-12 on a second Orderly (same build, port 4188), signed in as the admin of a new
workspace: bulk delete of `cus_001`, `cus_002`, `cus_003`, `cus_060` answered
`{"action":"delete","affected":["cus_060"],"skipped":[{"id":"cus_001","reason":"has_open_orders"},...]}`;
`POST /api/test/reset` answered `200 {"ok":true,"workspace":{"id":"ws_0ec1833b","name":"Sam Shop"}}`.

## Deliberate failure

None.

## VERIFY

- Resolved (outline VERIFY "endpoint behaviour and docs location from the built app"): `/api/docs` is a
  self-hosted docs page (heading "Orderly API", regions per tag, for example "Customers" and "Test support");
  `/api/openapi.json` reports `openapi: "3.1.0"`; `POST /api/test/reset` has the summary "Put the caller's
  workspace back to the exact seed" and is allowed for any role; sign-up goes to `/dashboard` and sets the
  `orderly_session` cookie (all from the running app, 2026-12-12).
- Resolved: `DELETE /api/customers/:id` refuses customers with open orders (409 `customer_has_orders`), so the
  test deletes `cus_060`, which has none.
- Open: the outline wants "the reset call made from the Swagger UI". Orderly's `/api/docs` is a static reference
  page with no "Try it out" button, so the reset is made from the test (or with curl) instead. Adjust the script.
- Open: the outline says "delete a few customers"; most seeded customers have open orders. Delete through the
  UI only customers without open orders, or show the bulk delete's "skipped" answer.
- Resolved: `npx eslint course/lessons/05-02-your-own-workspace-the-reset-and-the-rest-api-with-its-openapi-page` is clean.
- TODO(recording): `/customers` before and after the reset in Chrome; DevTools Application showing the session
  cookie of the new workspace.
