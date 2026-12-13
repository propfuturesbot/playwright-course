# 51.6 Where a human must decide

- **Type:** demo
- **Code:** `total-by-chance.spec.ts`
- **Playwright:** 1.66.0

Added 2026-12-13 (owner rule: every lecture shows real code and a real run).

## What it demonstrates

A test that is green for the wrong reason: the outline's total that matches the seed by chance. The draft places
an order for one Wireless keyboard ($59.00) for Dana Birch, opens `/orders`, and checks the Orders table contains
"$59.00": green. The reviewer's question, "would it fail if nothing was placed?", is the second test: the same
check with no order at all is also green, and the rows it matched are two seeded orders, ORD-1037 (Glenn Ellery)
and ORD-1013 (Carmen Abbot). The reviewed test reads its own order number from the toast ("Order ORD-1041
placed"), finds that row, and checks its customer and its total.

No agent session is shown or claimed: the draft was written for this demo in the shape the outline describes.

## Commands on camera

```sh
npx playwright test course/lessons/51-06-where-a-human-must-decide --project=chromium --workers=1
```

Real result on 2026-12-13 (macOS, Orderly on port 4100):

```text
Running 3 tests using 1 worker
  ✓  1 [chromium] › …/total-by-chance.spec.ts:26:1 › places an order for a keyboard (570ms)
ORD-1037 Glenn Ellery Placed Normal Overdue by 342 days $59.00
ORD-1013 Carmen Abbot Paid Normal Overdue by 332 days $59.00
  ✓  2 [chromium] › …/total-by-chance.spec.ts:36:1 › the same check, with no order placed (175ms)
placed ORD-1041
  ✓  3 [chromium] › …/total-by-chance.spec.ts:49:1 › a placed order shows its own total (587ms)
  3 passed (2.1s)
```

The "Overdue by N days" text depends on the day the run happens (the seed's due dates are fixed in January 2026).

## Deliberate failure

None: the second test is the failure that does not happen.

## VERIFY

- Resolved: seed order totals (`app/server/src/seed.ts`; `GET /api/orders`): ORD-1037 and ORD-1013 total 5900
  cents; a fresh workspace's next order is ORD-1041 (as in 51.1).
- Resolved: the review questions are 51.6's outline list and 35.4's `review-checklist.md`.
- Open: the real agent-written test and its session (outline "Real on screen") are not recorded here.
