# Triage: night run 49136080991 (buggy build)

Workflow: "Lesson 51.5: night run on the buggy build".
Suite: night-run.spec.ts, 4 tests, traces in night-run/.
Read-only: no test was edited, nothing was re-run.

## Summary

| Test | Class | Confidence |
|---|---|---|
| an order total counts every unit | app bug | high |
| a viewer cannot delete a customer | app bug | high |
| saving a customer confirms it | test bug | high |
| the orders page lists orders | not a failure | medium |

Two causes are shared by no tests, so there are no groups of
failures with one cause. The two app bugs are separate defects
in separate endpoints. The suite ran on the buggy build, so
app-bug failures are expected there.

## 1. an order total counts every unit (spec line 16)

- Error: expected total 1350, received 450.
- Trace: POST /api/test/workspaces, then POST /api/orders. The
  status check on line 15 (201) passed; only the total is wrong.
- 450 is one unit of prd_001 (1350 / 3). The API ignores
  quantity. The test data is right: 3 units, 3 x 450 = 1350.
- Class: app bug. Confidence: high. It is the same each call and
  it is in the API response, not in timing.
- Next step: report it as a defect (order total ignores quantity)
  with the request body; do not change the 1350.
- Prove it is not flaky:
  `npx playwright test night-run.spec.ts -g "order total"
  --repeat-each=5` (needs the buggy build). Expect 5 failures
  with 450. On the normal build it must pass.

## 2. a viewer cannot delete a customer (spec line 30)

- Error: expected status 403, received 200.
- Trace: workspace created, manager POST /api/customers made
  cus_061, viewer DELETE /api/customers/cus_061 answered 200.
- AGENTS.md says the API answers 403 for a viewer. A 200 means
  the permission check is missing. The customer was deleted.
- Class: app bug (broken access control). Confidence: high.
- Next step: report it as a defect, severity high, because a
  viewer can delete data. Keep the test red.
- Prove it is not flaky:
  `npx playwright test night-run.spec.ts -g "viewer cannot"
  --repeat-each=5`. Expect 5 failures with 200.

## 3. saving a customer confirms it (spec line 55)

- Error: toContainText "Customer created" failed in 5 s.
- Call log: the toast region held "Customer saved" in 12 polls,
  then was empty. The app showed a toast and it never said
  "Customer created".
- Trace: POST /api/customers answered 201, then the page went to
  /customers/cus_061. The save worked; only the wording differs.
- The spec comment says it is stale on purpose (TRIAGE_DEMO=1,
  written when the toast read "Customer created"). The text is
  out of date in the test.
- Class: test bug (stale expectation). Confidence: high. This
  is not a timeout problem: the text never matched. Do not raise
  the timeout.
- Caveat: the toast was cleared by the time of the last polls.
  That is the app's normal auto-dismiss, not a cause.
- Next step: a person decides whether "Customer saved" is the
  intended copy; if so, update the test's text. I did not edit.
- Prove it is not flaky:
  `npx playwright test night-run.spec.ts -g "saving a customer"
  --repeat-each=5`. Expect 5 identical failures. If one passes,
  reopen it as flaky.

## 4. the orders page lists orders (spec line 37)

- The trace has no error and no failed action. The assertion
  "not toHaveCount(0)" passed in 67 ms. GET /api/orders gave 200
  with 23.9 KB. It has no error-context.md, unlike the other
  three.
- I could not read the pass or fail status in the HTML report
  here, so I treat it as passed in this run. Confidence: medium.
- Weak test: "not 0 rows" also passes with only a header row.
  Not a cause of this run's red, but a risk to note.
- Next step: confirm its status in the report
  (`npx playwright show-report night-run/playwright-report`).
  If it shows flaky (passed on retry), run
  `npx playwright test night-run.spec.ts -g "orders page"
  --repeat-each=10`.

## Environment

No sign of environment trouble: every request got an answer,
the server was up, workspaces were created in under 100 ms.
