# Orderly API: contract notes

`SPEC.md` is the contract. This file records every place where the spec left a choice open and what
the server does, with the exact shapes. The machine-readable version is `GET /api/openapi.json`
(human view: `/api/docs`). The schemas live in `src/schemas.ts`.

## General

- Errors: `{ "error": { "code": string, "message": string, "fields"?: { [field]: string } } }`.
  `fields` holds one message per field; nested fields use dots (`lines.0.productId`).
- Error codes and statuses:

  | Status | `code` | When |
  |---|---|---|
  | 400 | `bad_request` | Malformed JSON |
  | 401 | `unauthorized` | No session or a bad or expired token |
  | 402 | `card_declined` | Store checkout with the declined test card `4000 0000 0000 0002` (`fields["payment.cardNumber"]` set) |
  | 401 | `invalid_credentials` | Login with a wrong email or password (message `Wrong email or password.`) |
  | 403 | `forbidden` | The role does not allow the action |
  | 404 | `not_found` | Unknown id, unknown `/api` path, or an id of another workspace |
  | 409 | `duplicate_email` | Customer email used in the workspace; signup email already has an account (`fields.email` set) |
  | 409 | `out_of_stock` | Store checkout asks for more than is in stock (`fields["items.<i>.quantity"]` set) |
  | 409 | `customer_has_orders` | Deleting a customer with orders that are not cancelled |
  | 409 | `illegal_status_transition` | Illegal order status move |
  | 409 | `order_locked` | Editing a shipped or cancelled order |
  | 409 | `default_workspace` | `DELETE /api/test/workspace` on "Demo Company" |
  | 412 | `precondition_failed` | `If-Match` does not match the current version |
  | 413 | `payload_too_large` | JSON body over 100 KB, upload over 11 MB in total |
  | 413 | `file_too_large` | One uploaded file over 2 MB (`fields.files` set) |
  | 415 | `unsupported_media_type` | A body without `Content-Type: application/json` (or multipart for uploads) |
  | 422 | `validation_error` | Body, query or path failed validation (`fields` set) |
  | 422 | `too_many_files` | More than 5 files in one upload |
  | 423 | `account_locked` | Login of a locked user with the right password (a wrong password is 401) |
  | 4xx/5xx | `forced_failure` | The `x-orderly-fail` switch |
  | 500 | `internal_error` | Anything unexpected (no details in the response) |

- Lists that are not paged return `{ items, total }`: products, orders, tasks, users, attachments, audit.
  Customers return `{ items, page, pageSize, total }`.
- Ids are strings and are **per workspace**: every fresh workspace has `cus_001` to `cus_060`, `prd_001` to `prd_024`,
  `ord_001` to `ord_040` (numbers `ORD-1001` to `ORD-1040`), `tsk_001` to `tsk_009`, `att_001`, `att_002`,
  `usr_001` (admin), `usr_002` (manager), `usr_003` (viewer). New records continue the sequence (`cus_061`, `ORD-1041`).
  Ids are not reused after a delete; `POST /api/test/reset` restarts the sequences.
- Timestamps are ISO 8601 UTC strings (`2026-01-15T09:00:00.000Z`). Dates without a time (`dueDate`, `shipAfter`,
  task `dueDate`) are `YYYY-MM-DD` strings or `null`. Money is integer cents.
- Every `/api` response has `Cache-Control: no-store` unless noted.
- Unknown JSON properties are ignored, not rejected.

## Auth

- One session per login. The same random token is the value of the `orderly_session` cookie and the `token` in the
  response body, so cookie and `Authorization: Bearer <token>` are interchangeable. A bearer token wins when both are sent.
- Cookie: `HttpOnly; SameSite=Lax; Path=/; Max-Age=2592000` (30 days), `Secure` only over https.
- `POST /api/auth/login` 200 and `POST /api/auth/signup` 201 return
  `{ user: { id, name, email, role, locked }, workspace: { id, name }, token }`.
- `GET /api/me` returns `{ user, workspace }`.
- `POST /api/auth/logout` always returns 200 `{ "ok": true }`, deletes the session and clears the cookie.
- Emails are trimmed and lower-cased. User emails are unique across all workspaces.
- Signup: `password` needs at least 8 characters. The new workspace gets the full seed, the signer as `usr_001` (admin),
  plus a generated manager and viewer (`manager.<suffix>@orderly.test`, `viewer.<suffix>@orderly.test`, password `orderly123`).
- Roles: `viewer` can only read (every mutation is 403, except logout and the test endpoints);
  `manager` can create and edit customers, orders, tasks and attachments, and bulk activate and deactivate;
  only `admin` can delete customers (single or bulk) and read `/api/audit`. `GET /api/users` is manager and admin.
- The role check runs after body validation, so a viewer who sends an invalid body gets 422, not 403.

## Customers

- Shape: `{ id, name, email, phone, company, country, status, tier, notes, newsletter, createdAt, updatedAt, version }`.
  `newsletter` (boolean) is an addition for the form's switch.
- `GET /api/customers`: defaults `page=1`, `pageSize=10`, `sort=name`, `order=asc`. `pageSize` other than 10, 25, 50,
  `page` below 1, an unknown `sort`, `order`, `status` or `tier` are 422. An empty value (`status=`) means "no filter".
  `q` is a case-insensitive "contains" on name, email and company. `country` matches the code, any letter case.
  Sorting ignores letter case; ties are broken by `id`. A page past the end returns `items: []` with the real `total`.
- `POST /api/customers` 201: required `name` (1 to 100) and `email`; optional `phone` (max 40), `company` (max 100),
  `country` (two letters, default `US`), `status` (default `active`), `tier` (default `standard`), `notes` (max 500),
  `newsletter` (default `false`). Sets `ETag` and `Location`.
- `GET /api/customers/:id`: `ETag: "<version>"` (a quoted integer, starting at `"1"`).
- `PUT /api/customers/:id` 200: **only the fields in the body are changed** (a full object works too). Every successful
  update adds 1 to `version`. `If-Match` accepts `"3"`, `W/"3"`, `3` and `*`; a mismatch is 412; without the header
  there is no check.
- `DELETE /api/customers/:id` 200 `{ "ok": true }`. Also removes the customer's attachments and cancelled orders.
- `POST /api/customers/bulk` 200: `{ action, affected: string[], skipped: [{ id, reason: "not_found" | "has_open_orders" }] }`.
  `ids`: 1 to 200. `delete` needs admin (403 for a manager) and skips customers with open orders instead of failing.
- `GET /api/customers/export.csv`: all matching rows (no paging), same filters and sort. Columns
  `id,name,email,phone,company,country,status,tier,createdAt`, CRLF line ends, `Content-Type: text/csv; charset=utf-8`,
  `Content-Disposition: attachment; filename="customers.csv"`. Cells that would run as a spreadsheet formula get a
  leading `'`.

## Attachments

- Shape: `{ id, customerId, fileName, size, mimeType, uploadedAt }`. Content is stored in the database.
- `GET /api/customers/:id/attachments`: `{ items, total }`, oldest first.
- `POST /api/customers/:id/attachments` (manager, admin): `multipart/form-data` with one or more parts named `files`
  (`file` is accepted too). 201 `{ items, total }` with the stored files. Limits are per request: 5 files, 2 MB each.
- `GET /api/customers/:id/attachments/:attachmentId/download`: the bytes with the stored `Content-Type` and
  `Content-Disposition: attachment`.
- `DELETE /api/customers/:id/attachments/:attachmentId` (manager, admin): 200 `{ "ok": true }`.

## Products

- `GET /api/products`: `{ items, total }` in id order. `q` searches name and sku; `category` is an exact match;
  `active` is `true` or `false`. Categories: `Office supplies`, `Furniture`, `Electronics`, `Software` (6 each).
  Two seeded products are inactive (`prd_006`, `prd_018`), one has no stock (`prd_012`).

## Orders

- Shape: `{ id, number, customerId, customerName, status, lines: [{ productId, productName, sku, quantity, unitPrice,
  lineTotal }], subtotal, discountPercent, total, dueDate, shipAfter, priority, giftWrap, note, cancelReason, createdAt,
  updatedAt, version }`. Additions to the spec's model: `customerName`, `productName`, `sku`, `lineTotal`, `subtotal`,
  `discountPercent` (0 to 20, for the form's slider), `shipAfter`, `cancelReason`.
- `total = round(subtotal * (100 - discountPercent) / 100)`. `unitPrice` always comes from the product; a `unitPrice`
  in the request is ignored.
- `GET /api/orders`: `{ items, total }`, newest first. Filters: `status`, `priority`, `customerId`, `q` (order number or
  customer name), `limit` (1 to 999; `total` still counts all matches).
- `POST /api/orders` 201 (manager, admin): `{ customerId, lines: [{ productId, quantity }], dueDate?, shipAfter?,
  priority? (default normal), giftWrap? (false), discountPercent? (0), note? (max 500), status? ("draft" default, or
  "placed") }`. 1 to 50 lines, quantity 1 to 999. An unknown customer or product is 422 (`fields.customerId`,
  `fields["lines.0.productId"]`).
- `PUT /api/orders/:id` 200: only the fields in the body are changed; `status` in the body is ignored. Shipped and
  cancelled orders return 409 `order_locked`. `If-Match` works as for customers; `GET /api/orders/:id` sends the `ETag`.
- `POST /api/orders/:id/status` 200 with the order: body `{ status, reason? }`. Legal moves: `draft` to `placed` or
  `cancelled`; `placed` to `paid` or `cancelled`; `paid` to `shipped` or `cancelled`. `shipped` and `cancelled` are
  final. `reason` (max 200) is stored as `cancelReason` when cancelling.
- `GET /api/orders/:id/invoice`: an HTML page, title `Invoice ORD-1001 · Orderly`, one `h1` `Invoice ORD-1001`,
  a table with caption `Order lines`, test ids `invoice-customer`, `invoice-status`, `invoice-total`.
- `GET /api/orders/:id/invoice.pdf`: a one-page PDF, `Content-Disposition: attachment; filename="invoice-ORD-1001.pdf"`.
- There is no endpoint to delete an order.

## Tasks

- Shape: `{ id, title, column, position, assigneeId, dueDate }`. `position` is the zero-based index inside the column.
- `GET /api/tasks`: `{ items, total }`, ordered by column (todo, doing, done) and position.
- `POST /api/tasks` 201 (manager, admin): `{ title, column? (default todo), assigneeId?, dueDate? }`; added at the end.
- `PUT /api/tasks/:id` 200: `{ title?, assigneeId?, dueDate? }`. Moving goes through reorder.
- `POST /api/tasks/reorder` 200: `{ id, column, position }`; a `position` past the end means "last". Both columns are
  renumbered from 0. Returns **all** tasks as `{ items, total }`.
- There is no endpoint to delete a task.

## Store (public storefront)

No sign-in needed. With a session the store works in the caller's workspace, without one in the default workspace
"Demo Company" (`ws_demo`). Only active products are sold (22 of the 24; `prd_006` and `prd_018` are inactive).
Store details (description, rating, review count, image) are fixed seed values per SKU in `src/catalog.ts`; ids,
names, prices and stock are the products table's.

- Product shape: `{ id, sku, name, category, categorySlug, price, stock, inStock, description, rating, reviewCount,
  image }`. `rating` has one decimal (3.6 to 4.9); `image` is `/products/<sku in lower case>.webp`, served by the web app.
- `GET /api/store/products`: `{ items, page, pageSize, total }`. Query: `q` (name, SKU or description, any case),
  `category` (slug such as `furniture`, or the name), `sort` = `featured` (default: `reviewCount * rating`, highest
  first) | `price-asc` | `price-desc` | `rating` | `name`, `page` from 1, `pageSize` 1 to 48 (default 12). Ties break by id.
  Anything else is 422.
- `GET /api/store/products/:sku`: one product; the SKU is matched in any letter case. Unknown or inactive is 404.
- `GET /api/store/categories`: `{ items: [{ name, slug, description, image, productCount }], total }` in the order
  Office supplies, Furniture, Electronics, Software; `image` is `/products/cat-<slug>.webp`.
- `POST /api/store/checkout` 201:
  `{ items: [{ sku | productId, quantity 1 to 99 }] (1 to 50), contact: { name, email }, shipping: { line1, city,
  postcode, country (two letters) }, payment: { cardNumber, expiry "MM/YY", cvc (3 or 4 digits) } }`.
  Returns `{ orderNumber, orderId, total, status: "paid", cardLast4, customerId }` and `Location: /api/orders/<id>`.
  - Test cards only: `4242 4242 4242 4242` is paid; `4000 0000 0000 0002` is 402 `card_declined`; any other number
    (spaces and dashes are ignored) is 422 with `fields["payment.cardNumber"]`. An expiry before the current month is 422.
  - Lines for the same product are merged. Stock is checked first: more than in stock is 409 `out_of_stock` and
    nothing changes.
  - The customer is found by email in the workspace, or created (`status` active, `tier` standard, `country` from
    the shipping address, note "Created by a web store checkout."). The order gets the next number, status `paid`,
    priority `normal`, no discount, unit prices from the products, and the note
    `Web store order, paid by test card ending 4242. Ship to <address>.` Stock goes down by the quantities.
  - Only the last four digits of the card are stored (table `payments`, with the amount); the card number, expiry
    and CVC are never stored or returned.
  - The audit entry is written as for every POST; without a session it is listed under "Demo Company".

## Reports, widgets, users

- `GET /api/reports/sales` (after about 3 s): `{ generatedAt, rows: [{ category, orders, units, revenue }],
  totals: { orders, units, revenue } }` over placed, paid and shipped orders.
- `GET /api/reports/status`: `{ status: "running" | "ready", startedAt, readyAt }`. The first call of a session starts the
  clock; about 4 s later it is `ready` and stays so. Addition: `?restart=1` starts it again.
- `GET /api/widgets/rates`: `{ base: "USD", asOf, rates: { EUR, GBP, JPY, INR } }`.
  `GET /api/widgets/weather`: `{ city, temperatureC, condition, updatedAt }`. Both are fixed data and need sign-in.
- `GET /api/users`: `{ items: [{ id, name, email, role, locked }], total }`.
- Addition: `GET /api/audit` (admin): `{ items: [{ id, at, userId, method, path, status }], total }`, newest first,
  `limit` 1 to 999 (default 100). An entry is written for every POST, PUT, PATCH and DELETE under `/api`, whatever the
  outcome (also 4xx and forced failures). Calls without a session are stored without a workspace and are not listed.
- `GET /api/health`: `{ status: "ok", version }`. `GET /api/version`: `{ version, features: { testApi, delaySwitch,
  failSwitch } }`.
- The dashboard's stat cards have no endpoint of their own: compute them from the lists.

## Test support (off when `ORDERLY_TEST_API=0`: the routes return 404 and leave the OpenAPI document)

- `POST /api/test/workspaces` 201, no auth, optional body `{ name? }`:
  `{ workspace: { id, name }, users: { admin, manager, viewer } }`, each user
  `{ id, name, email, password, role, token }`. Emails are `admin.<8 hex>@orderly.test` and so on; the password is
  `orderly123`; the workspace id is `ws_<8 hex>`.
- `POST /api/test/reset` 200 `{ ok: true, workspace }`: any role. Rebuilds customers, products, orders, tasks,
  attachments, id sequences and the audit log of the caller's workspace. Users and sessions stay, so tokens keep working.
- `DELETE /api/test/workspace` 200 `{ ok: true }`: any role. Deletes the workspace with its users and sessions.
  The default workspace (`ws_demo`) answers 409.
- Switches (every `/api` path, including health and the test endpoints): `x-orderly-delay: <ms>` waits first
  (values above 10000 are cut to 10000; a value that is not a whole number is ignored); `x-orderly-fail: <status>`
  then answers with that status and `error.code = "forced_failure"` without running the handler (only 400 to 599;
  other values are ignored). Sending both waits and then fails.

## Seed facts that tests can rely on

- **Seed day** (this replaces the fixed seed clock of `SPEC.md`): every seeded date is a fixed offset from the seed day,
  at 09:00:00 UTC. The seed day is `ORDERLY_SEED_DATE` (`YYYY-MM-DD`) when that is set, else the current UTC date at the
  moment the workspace is seeded or reset. With a pinned day the seed is identical on every run; ids and all values
  that are not dates never depend on the day. Offsets (days relative to the seed day):

  | Data | Offset | With `ORDERLY_SEED_DATE=2026-01-15` |
  |---|---|---|
  | Customer `createdAt` | `-(90 - floor(1.5 * i))` for the i-th customer from 0: -90 down to -2, id order is creation order | `cus_001` `2025-10-17T09:00:00.000Z`, `cus_060` `2026-01-13T09:00:00.000Z` |
  | Order `createdAt` | `ord_001` to `ord_020`: -45, -43, ... -7. `ord_021` to `ord_040`: -5 up to 0 (four per day or so) | `ord_001` `2025-12-01`, `ord_040` `2026-01-15T09:00:00.000Z` |
  | Order `dueDate` | cycles through -10, -3, -1, 0, +1, +3, +7, +14, +30 (order i from 0 uses entry i mod 9) | `ord_001` `2026-01-05`, `ord_004` `2026-01-15` (due today) |
  | Task `dueDate` | `tsk_001` to `tsk_009`: -1, 0, +2, +5, +1, +3, +7, -2, +10 | `tsk_001` `2026-01-14` |
  | Attachment `uploadedAt` | -1 day, 09:00 and 10:00 UTC | `2026-01-14T09:00:00.000Z` |
  | Widgets `asOf` / `updatedAt` | the seed day at 09:00 UTC (pinned day, else today) | `2026-01-15T09:00:00.000Z` |

- Eight paid or shipped orders (`ord_023`, `024`, `028`, `029`, `033`, `034`, `038`, `039`) are created 0 to 5 days before
  the seed day, so they fall in the seed day's month from the 6th of the month on ("revenue this month").
- Before 09:00 UTC the newest seeded rows (offset 0) carry a time a few hours ahead of the real clock.
- The default workspace is seeded once, on first start, so its dates are relative to that day. `POST /api/test/reset`
  (or deleting `.data/`) moves it to today.
- Customers: the first by name and by id is `Avery Abbot` (`cus_001`, `avery.abbot@example.test`).
  Status: 36 active, 12 inactive, 12 lead. Tier: 6 platinum, 12 gold, 42 standard. Countries: US, GB, DE, FR, IN, JP, BR, CA.
- Orders: 8 per status. Customers `cus_001` to `cus_020` have 2 orders each; `cus_021` to `cus_060` have none
  (so they can be deleted). `cus_005`, `cus_010`, `cus_015` and `cus_020` only have cancelled orders. `ord_001` is a draft.
- Tasks: `tsk_001` to `tsk_003` in todo, `tsk_004` to `tsk_006` in doing, `tsk_007` to `tsk_009` in done.
- Attachments on `cus_001`: `welcome-letter.txt` and `price-list.csv`.
- Default workspace: `ws_demo` "Demo Company" with `admin@orderly.test`, `manager@orderly.test`,
  `viewer@orderly.test` and `locked@orderly.test` (`usr_004`), all with password `orderly123`.

## Serving

- `/api/*` is the API. Every other GET is the web app: a file from `web/dist` (or `web/public` when dist does not
  have it), else `index.html` for paths without a file extension, else 404. `/frames/*` is plain static files of the
  web app; the server has no routes of its own for it. Without `web/dist/index.html` the answer is a 503 page that
  says the web app is not built.
