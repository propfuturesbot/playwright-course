# Test ids in the Orderly web app

`data-testid` is used only where an element has no role or label of its own, or where its text repeats on
the page. Everything else is found by role, label or text. This file lists every test id.

## App pages

| Test id | Page | Element | Why it has a test id |
|---|---|---|---|
| `workspace-name` | every page with the header | Workspace name in the header | Plain text that differs per workspace |
| `stat-skeleton` | `/dashboard` | Grey placeholder in a stat card while its value loads (up to 4 at once) | No role, no text |
| `report-status` | `/dashboard` | Status badge of the sales report ("Running", "Ready") | A badge with no role; "Ready" is common text |
| `file-drop-zone` | `/customers/:id`, Files tab | Drag-and-drop zone for uploads | A `div` with no role |
| `order-subtotal` | `/orders/new`, `/orders/:id` | Subtotal amount | Amounts repeat (line totals, subtotal, total) |
| `order-discount-amount` | `/orders/new`, `/orders/:id` | Discount amount | Same |
| `order-total` | `/orders/new`, `/orders/:id` | Total amount | Same |
| `order-status` | `/orders/:id` | Status badge next to the heading | A badge with no role |
| `column-count-todo`, `column-count-doing`, `column-count-done` | `/tasks` | Task count of a column ("3 tasks") | The same text appears in every column |

## Store pages

| Test id | Page | Element | Why it has a test id |
|---|---|---|---|
| `cart-total` | `/cart` | Total of the order summary | The same amount shows as the subtotal |
| `checkout-total` | `/checkout` | Total of the order summary | Same, and the Pay button repeats it |

Everything else in the store is found by role and name: product cards are `article`s named by the product
(`getByRole('article', { name: 'Task chair' }).getByRole('button', { name: 'Add to cart' })`), the product page's
buy box is a region named by the product, the landing page's featured product is the region "Featured product",
and the header cart link is named with its live count ("Cart, 2 items").

## Playground pages

| Test id | Page | Element | Why it has a test id |
|---|---|---|---|
| `build-info` | `/playground/locators` | "Build 0.1.0" box | The "find by test id" example |
| `product-card-dsk-100`, `product-card-chr-210`, `product-card-lmp-330` | `/playground/locators` | The first three product cards (the other three have none, on purpose) | Teaching: some cards have a test id, some do not |
| `rich-text-html` | `/playground/inputs` | HTML of the rich-text box | `code` element with no role |
| `input-summary` | `/playground/inputs` | JSON with the current value of every input | `pre` element with no role |
| `cover-overlay` | `/playground/waiting` | Overlay that covers the "Send report" button for 2 seconds | No role; its text "Loading..." is generic |
| `inert-region` | `/playground/waiting` | The region that is `inert` for 2 seconds | A `div` with no role |
| `context-area` | `/playground/mouse` | Area that opens the context menu on right click | A `div` with no role |
| `project-name` | `/playground/mouse` | Label that turns into an input on double click | A `span` whose text changes |
| `external-drop-zone` | `/playground/mouse` | Zone that accepts files dragged from outside | A `div` with no role |

## Custom test attribute

One section of `/playground/locators` ("Custom test attribute") uses `data-qa` instead of `data-testid`:
`plan-basic`, `plan-team` (the two plan boxes), `choose-basic`, `choose-team` (their "Choose plan" buttons) and
`plan-result` (the result text).

## Other stable hooks (not test ids)

- `data-hydrated="false" | "true"` on the "Subscribe" button of `/playground/waiting`: `true` once its click
  handler is attached.
- `data-value="YYYY-MM-DD"` on the "Due date" field of the order form: the chosen date in ISO form.
- `data-kind="success" | "error" | "info"` on each toast.
- `data-category="office-supplies" | "furniture" | "electronics" | "software"` on store product cards, category
  tiles and the product page.
- `data-company-of="<customer id>"` on the company text of each `/customers` row (used to detect truncation).
- `data-task-id` on task cards and `data-item` on the rows of the "Priorities" list.
- The invoice page (`/api/orders/:id/invoice`) is rendered by the server; its test ids are listed in
  `server/CONTRACT-NOTES.md`.
