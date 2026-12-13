# Scenario handed to the agent

From the order-form scenario list explored in 47.7, after a
person pruned it. Format: 47.7 `SCENARIO-FORMAT.md`.

| id | priority | type | steps | expected |
|----|----------|------|-------|----------|
| ORD-01 | P1 | happy | 1. Open /orders/new 2. Choose customer Dana Birch 3. Product Task chair, quantity 1 4. Place order, confirm in the dialog | Toast "Order ORD-1041 placed", heading "Order ORD-1041", the order is first in the Orders table, and the audit log has `POST /api/orders` with status 201 |
