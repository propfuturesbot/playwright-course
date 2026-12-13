# Orderly: one-page test plan

The brief: Orderly has a new release. Find what is wrong with it
before customers do. Nobody hands over a list of defects.

## Areas, risk and layer

| Row | Area | Risk if it breaks | Priority | Layer |
| --- | --- | --- | --- | --- |
| 1 | Orders | No order, no money | P1 | UI and API |
| 2 | Roles | People do what they must not | P1 | API |
| 3 | API contract | Other systems break | P1 | API |
| 4 | Customers | Wrong people get the orders | P2 | UI and API |
| 5 | Products | Wrong prices on orders | P2 | API |
| 6 | Tasks | The team loses track | P3 | UI |

UI for what the user sees and does. API for rules about data.

## First checks

- Row 1: a new order shows in the orders list.
- Row 2: a viewer cannot create an order.
- Row 3: an order with no lines is refused with 422.

## Done means

- Every P1 row has its checks, at the layer named above.
- Every P2 row has at least one check.
- Gaps are written down here, not left out.
- Each test names its row, so a red test points at the plan.
