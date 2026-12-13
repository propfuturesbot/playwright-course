# review-test findings: branch with 51.1 and 51.2

Machine checks first (`npm run check`, then the tests):
green. Then the questions a machine cannot answer.

| # | File and line | Finding | Severity |
|---|---------------|---------|----------|
| 1 | `pages/date-picker.ts`, `pick()` | Only moves forward. A date in an earlier month clicks "Next month" 24 times and times out with no clear message. The proving test only picks a later month, so it cannot catch this. | must fix |
| 2 | `date-picker.spec.ts` | One proving test covers one direction. Add a test for a date in an earlier month. | must fix |
| 3 | `create-order.spec.ts` (51.1) | The audit check finds a `POST /api/orders` 201 entry but cannot tell which order it was: the audit API records method, path and status only. Fine in a fresh workspace; say so in a comment. | note |

Could this pass when the feature is broken? Finding 1: yes,
for any date before the calendar's current month.
