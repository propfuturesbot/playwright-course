# Defect report: Orderly buggy build, run 49136083947

Capstone suite (53.2) on both builds in GitHub Actions. The
normal job passed (2 of 2), the buggy job failed (1 failed,
1 passed). One defect found.

## D1: A placed order loses its quantities in the total

- **Severity:** blocker (customers are charged the wrong amount)
- **Where:** `/orders/new`, then the order page; `POST /api/orders`
- **Found by:** `order-total.spec.ts`, "a placed order keeps the
  total the form showed", buggy job of
  https://github.com/propfuturesbot/playwright-course/actions/runs/49136083947
- **Steps:**
  1. Sign in as an admin and open `/orders/new`.
  2. Customer: Avery Abbot. Product: Notebook A5 ($4.50).
  3. Quantity: 3. The form shows Total $13.50.
  4. Place order, then confirm "Place order?".
- **Expected:** the order page shows Total $13.50.
- **Actual:** the order page shows Total $4.50, the price of one
  unit. The form was right; the saved order is wrong.
- **Evidence:** artifact `report-buggy` of the run: HTML report
  and `test-results/order-total-a-placed-order-keeps-the-total-
  the-form-showed-buggy/trace.zip`.
