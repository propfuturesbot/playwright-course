# 53.1 The brief and your test plan

- **Type:** concept
- **Code:** `plan.spec.ts`, `test-plan.md`
- **Playwright:** 1.66.0

Added 2026-12-13 (owner rule: every lecture shows real code and a real run).

## What it demonstrates

`test-plan.md` is the one-page plan for Orderly: six rows (orders, roles, API contract, customers, products,
tasks), each with the risk if it breaks, a priority (P1 to P3) and the layer that tests it; the first check for
each P1 row; and what "done" means. It names no defect: the buggy build's defects are unlisted on purpose (see 53.2), and the plan
must not hint at one. `plan.spec.ts` holds the first three tests, one per P1 row. Each carries the `@p1` tag and a
`plan` annotation with its row number, and an `afterEach` logs `row N: <title>`, so every result points back at the
plan. Row 1 (orders, UI and API): an order created by API in a fresh workspace shows in the Orders table. Row 2
(roles, API): a viewer's `POST /api/orders` gets 403. Row 3 (API contract): an order with no lines gets 422 with the
field message "Add at least one line.".

## Commands on camera

```sh
npx playwright test course/lessons/53-01-the-brief-and-your-test-plan
```

Real result:

```text
Running 3 tests using 1 worker
row 1: a new order shows in the orders list
  ✓  1 [chromium] › plan.spec.ts:22:1 › a new order shows in the orders list @p1 (808ms)
row 2: a viewer cannot create an order
  ✓  2 [chromium] › plan.spec.ts:43:1 › a viewer cannot create an order @p1 (30ms)
row 3: an order with no lines is refused
  ✓  3 [chromium] › plan.spec.ts:57:1 › an order with no lines is refused @p1 (31ms)
  3 passed (1.2s)
```

Run on 2026-12-13 on the Mac with the same settings the recording worker uses (testDir = this folder, chromium, 1 worker, no retries, video on, slowMo 500) against a fresh Orderly (in-memory database, seed 2026-01-15) started on a scratch port, because the shared Orderly on port 4100 was being restarted by other runs at the time. Earlier the same day the tests also passed with `npx playwright test <folder> --project=chromium --workers=1` against port 4100.

## Deliberate failure

None.

## VERIFY

- Resolved: 403 for a viewer (`requireRole(c, 'manager')` on `POST /api/orders`) and the 422 message
  "Add at least one line." come from `app/server/src/routes/orders.ts` and `schemas.ts`, confirmed by the run.
- Resolved: the plan names no planted defect (outline VERIFY for 53.1).
- Resolved: the buggy build exists (2026-12-13); the plan stays the same, only 53.2 adds the project that targets it.
