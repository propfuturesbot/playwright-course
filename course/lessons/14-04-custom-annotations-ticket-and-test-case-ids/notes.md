# 14.4 Custom annotations: ticket and test-case ids

- **Type:** demo
- **Code:** `order-annotations.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Two Orderly order-form tests that carry structured metadata instead of numbers in their titles. The first has one
static annotation `{ type: 'issue', description: ... }`; the second has an array of three: an issue, a test-case id,
and an `_owner` annotation that the HTML report hides because its type starts with `_`. While the second test runs
it asks Orderly's `GET /api/health` for the build version and records it with
`test.info().annotations.push(...)`. The JSON reporter shows the annotations as data a reporter (later: Jira,
TestRail) can read.

## Commands on camera

```sh
npx playwright test order-annotations.spec.ts
npx playwright test order-annotations.spec.ts --reporter=json
npx playwright show-report
```

Real results on 2026-12-12: the first command `2 passed (930ms)`. The JSON run (written to a file with
`PLAYWRIGHT_JSON_OUTPUT_FILE`, `location` fields left out here) gave these annotations:

```text
the total follows the quantity
  {"type": "issue", "description": "https://tracker.example.test/ORD-482"}
a discount lowers the total
  {"type": "issue", "description": "ORD-517"}
  {"type": "test case", "description": "TC-1093"}
  {"type": "_owner", "description": "checkout team"}
  {"type": "orderly version", "description": "0.1.0"}
```

The static annotations carry a `location` (file, line, column); the runtime one does not.

## Deliberate failure

None.

## VERIFY

- Resolved: `{ annotation: { type: 'issue', description: '...' } }` or an array; "HTML reporter shows all
  annotations except those whose `type` starts with `_`"; runtime `test.info().annotations.push({ type, description })`
  (test-annotations, research/01 lines 318-319). `location` on annotations: release notes (research/01 line 175),
  seen in the real JSON output.
- Resolved: `GET /api/health` returns `{ status: "ok", version }` with no sign-in (app/SPEC.md); version 0.1.0 in
  the real run.
- Resolved: page facts from the running app: combobox "Product" with options "Standing desk ($429.00)" and
  "Task chair ($189.00)", button "Increase", slider "Discount %" (0 to 20), test id `order-total`.
  10 % off $189.00 is $170.10 (`total = round(subtotal * (100 - discountPercent) / 100)`, CONTRACT-NOTES).
- Resolved: the tracker URL and ids are invented examples (`tracker.example.test` is a reserved name).
- Open (recording): the HTML report showing the issue, test case and version annotations, and the `_owner` one
  missing.
