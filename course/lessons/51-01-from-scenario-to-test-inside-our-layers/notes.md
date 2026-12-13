# 51.1 From scenario to test, inside our layers

- **Type:** demo
- **Code:** `scenario.md`, `prompt.md`, `fixtures.ts`, `pages/order-form.page.ts`, `create-order.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

The agent gets one pruned P1 scenario (`scenario.md`, ORD-01: place an order, then find it in the Orders table
and in the audit log) and the nearest existing test, and the prompt (`prompt.md`) tells it which two files to
read and where things go. `create-order.spec.ts` is the finished test the session should end with: it imports
`test` from `fixtures.ts`, its locators live in `pages/order-form.page.ts`, and the audit log is checked through
the `api` fixture (`GET /api/audit`, admin only) because Orderly has no audit log page. The last step of the
prompt, five repeated runs, is the proof the skill demands before "done".

## Commands on camera

```sh
npx playwright test course/lessons/51-01-from-scenario-to-test-inside-our-layers --project=chromium --repeat-each=5
python3 course/tools/verify-lesson.py course/lessons/51-01-from-scenario-to-test-inside-our-layers
```

Real results on 2026-12-12: the `--repeat-each=5` run printed `5 passed (2.3s)`; `verify-lesson.py` printed
`1 passed (2.0s)` and `VERIFY PASS`.

## Deliberate failure

None.

## VERIFY

- Resolved: every name comes from the running app (accessibility snapshot of `/orders/new` and `/orders`, own
  Orderly on port 4174, 2026-12-12): combobox "Customer" with a listbox of options ("Dana Birch" is the first
  match for "Dana"), combobox "Product" with option "Task chair ($189.00)", button "Place order", dialog
  "Place order?" with its own "Place order" button, toast "Order ORD-1041 placed" in status "Notifications",
  heading "Order ORD-1041", table "Orders" whose first body row is the newest order.
- Resolved: the audit entry. `GET /api/audit` ("Audit entries of mutating calls, newest first (admin only)" in
  `/api/openapi.json`) returned `{"method":"POST","path":"/api/orders","status":201}` after the order.
- Resolved: ORD-1041 is stable because every test gets a fresh seeded workspace with orders ORD-1001 to ORD-1040.
- Resolved: `playwright.request.newContext({ baseURL, extraHTTPHeaders })` and fixtures with `use` per
  https://playwright.dev/docs/api-testing and https://playwright.dev/docs/test-fixtures.
- Open: `fixtures.ts` and `pages/order-form.page.ts` stand in for the framework's own fixtures and page objects,
  which another part of the course builds; switch the imports once that exists. The outline also says the audit
  log is seen "in the audit log": Orderly has only the API, no audit log page.
- Open: the live agent session (prompt, tool calls, diff, repeated runs) is recorded by a person. Narration must
  follow what the agent really wrote; this file is the expected end state, not a promise.
