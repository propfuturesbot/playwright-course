# Orderly: app specification (slice 1)

Orderly is the app under test for the Playwright course. It is a small back-office app: customers, products, orders,
tasks. It exists to be tested, so stability and clear semantics matter more than looks.
Feature source: `research/03-demo-app.md` section 7. This file fixes the contract for slice 1, which must support
course sections 1 to 12 (first tests, locators, actions, auto-waiting, assertions, pages/frames/dialogs/downloads, tools)
and the app tour in section 5. Later slices are listed at the end so the design leaves room for them.

## Non-negotiable rules

- One Node process, one port (default **4100**, env `PORT`). `npm start` in `app/` builds if needed and serves both the
  API and the built web app. `npm run dev` may use Vite's dev server with a proxy.
- Node.js 22, 24 and 26. TypeScript everywhere. No native modules: storage is the built-in `node:sqlite`
  (suppress its experimental warning), database file under `app/.data/` (git-ignored), `ORDERLY_DB=:memory:` supported.
- No network calls at runtime to anything but itself: no CDN fonts, no analytics. System font stack.
- Works on macOS, Windows and Linux. No shell-specific scripts (use Node scripts).
- Pinned dependency versions. Check each library's current docs before using it; do not code from memory.
- MIT licence. No real brands, no real people. No personal names, emails or local paths of the author anywhere.
- Plain, stable visual design: light theme, CSS variables, no animation longer than 150 ms except where a page exists
  to teach waiting. Fixed layout widths where possible so screenshots stay stable.
- Accessibility is a feature: real landmarks, one `h1` per page, labels on every form control, buttons are `button`,
  links are `a`, tables are `table` with `th scope`, dialogs are `<dialog>` or `role="dialog"` with `aria-modal` and a
  label, toasts in a `role="status"` live region, errors linked with `aria-describedby` and `aria-invalid`.
  The course teaches `getByRole` first, so accessible names must be deliberate and stable.
- `data-testid` only where a role or label would be ambiguous or absent (listed per page below). Not everywhere: the
  course needs both cases.
- Deterministic seed: fixed ids and names; dates sit at fixed offsets around a "seed day". The seed day is the current
  UTC date when a workspace is seeded or reset, or the value of `ORDERLY_SEED_DATE=YYYY-MM-DD` when set (CI and visual
  tests pin it). With a pinned seed day the data is identical on every run. Offsets are in `server/CONTRACT-NOTES.md`.

## Stack

- Server: a small typed HTTP framework for Node with route-level schemas from which the OpenAPI 3.1 document is
  generated (builder chooses, e.g. Hono with its OpenAPI/Zod integration, after reading current docs). Served at
  `/api/openapi.json`, with a self-hosted docs page at `/api/docs` (no CDN assets).
- Web: React + Vite + React Router, plain CSS, built to `app/web/dist`, served by the server with SPA fallback.
- Layout: `app/server/` (API, db, seed), `app/web/` (SPA), `app/shared/` (types shared by both), `app/scripts/`.
- Tests of the app itself: `node:test` for the API (fast, no browser). The course's Playwright suite lives outside `app/`.

## Data model

Workspace (tenant) owns everything. Users belong to one workspace and have a role: `admin`, `manager`, `viewer`.

- `Customer`: id, name, email, phone, company, country (ISO code), status (`active` | `inactive` | `lead`), tier
  (`standard` | `gold` | `platinum`), notes, createdAt, updatedAt, version (integer, for ETag).
- `Product`: id, sku, name, category, price (integer cents), stock, active.
- `Order`: id, number (`ORD-1001` style), customerId, status (`draft` | `placed` | `paid` | `shipped` | `cancelled`),
  lines [{productId, quantity, unitPrice}], total, dueDate, priority (`low` | `normal` | `high`), giftWrap (boolean),
  note, createdAt, updatedAt, version.
- `Task`: id, title, column (`todo` | `doing` | `done`), position, assigneeId, dueDate.
- `Attachment`: id, customerId, fileName, size, mimeType, uploadedAt (content stored in the database or `.data/`).
- `AuditEntry`: id, at, userId, method, path, status (written for every mutating `/api` call; UI page comes in slice 2).

Seed per workspace: 60 customers, 24 products in 4 categories, 40 orders across all statuses, 9 tasks (3 per column),
3 users (one per role), 2 attachments on the first customer.

Permissions: viewer reads only (mutations return 403); manager can create and edit but not delete customers or manage
users; admin can do everything.

## API (all under `/api`, JSON, errors as `{ "error": { "code", "message", "fields"? } }`)

Auth: UI uses an HttpOnly cookie session `orderly_session`; API clients may send `Authorization: Bearer <token>`.
Both are accepted on every endpoint.

| Method and path | Purpose |
|---|---|
| `GET /api/health` | `{ status: "ok", version }`, no auth |
| `GET /api/version` | version and feature flags, no auth |
| `POST /api/auth/signup` | `{ name, email, password, workspaceName }` creates a seeded workspace and its admin; sets cookie; returns `{ user, workspace, token }` |
| `POST /api/auth/login` | `{ email, password }`; sets cookie; returns `{ user, workspace, token }`; 401 on bad credentials; 423 for a locked user |
| `POST /api/auth/logout` | clears the session |
| `GET /api/me` | current user and workspace; 401 if not signed in |
| `GET /api/customers` | query `page` (1-based), `pageSize` (10, 25, 50), `sort` (`name`, `company`, `createdAt`, `status`), `order` (`asc`, `desc`), `q` (search in name, email, company), `status`, `tier`, `country`; returns `{ items, page, pageSize, total }` |
| `POST /api/customers` | create; 422 with `fields` on validation errors; 409 on duplicate email in the workspace |
| `GET /api/customers/:id` | returns the customer with an `ETag` header from `version` |
| `PUT /api/customers/:id` | update; optional `If-Match`; 412 when stale |
| `DELETE /api/customers/:id` | admin only; 409 if the customer has orders that are not cancelled |
| `POST /api/customers/bulk` | `{ ids, action: "activate" \| "deactivate" \| "delete" }` |
| `GET /api/customers/export.csv` | CSV download (auth required), honours the same filters |
| `GET /api/customers/:id/attachments`, `POST` (multipart, max 2 MB per file, max 5 files), `GET .../:attachmentId/download`, `DELETE` | attachments |
| `GET /api/products` | query `q`, `category`, `active` |
| `GET /api/orders`, `POST`, `GET /:id`, `PUT /:id`, `POST /:id/status` | orders; totals are computed by the server; illegal status moves return 409 |
| `GET /api/orders/:id/invoice` | HTML invoice page (opened in a new tab); `GET .../invoice.pdf` returns a small real PDF |
| `GET /api/tasks`, `POST`, `PUT /:id`, `POST /api/tasks/reorder` | kanban; reorder takes `{ id, column, position }` |
| `GET /api/reports/sales` | slow on purpose: answers after about 3 seconds (the "slow dashboard"); `GET /api/reports/status` flips from `running` to `ready` after about 4 seconds of the first call per session (polling badge) |
| `GET /api/widgets/rates`, `GET /api/widgets/weather` | stand-ins for third-party calls made by the dashboard (targets for mocking later) |
| `GET /api/users` | admin and manager; list of workspace users |

Test support (enabled unless `ORDERLY_TEST_API=0`):

| Method and path | Purpose |
|---|---|
| `POST /api/test/workspaces` | no auth; creates a fresh seeded workspace; returns `{ workspace, users: { admin, manager, viewer } }` each with `email`, `password`, `token` |
| `POST /api/test/reset` | auth; reseeds the caller's workspace to the exact seed |
| `DELETE /api/test/workspace` | auth; deletes the caller's workspace |

Delay and fault switches, accepted only on `/api` requests and only when the test API is enabled: request header
`x-orderly-delay: <ms up to 10000>` delays the response; `x-orderly-fail: <status 400-599>` makes the call fail with
that status. The web app forwards both when they are present in `localStorage` under `orderly.delay` / `orderly.fail`
(so a test or a student can slow the UI's own calls).

Default local workspace, created at first start: "Demo Company" with users `admin@orderly.test`, `manager@orderly.test`,
`viewer@orderly.test`, all with password `orderly123`, and `locked@orderly.test` (login returns 423).
These credentials are public test data and are printed on the sign-in page.

## Web pages (slice 1)

Shell: header with the app name, workspace name, a user menu button ("Account"), a primary nav (`nav` landmark,
"Main") with links Dashboard, Customers, Orders, Tasks, Playground; a `main` landmark; a toast region.
Routes are client-side; every page sets `document.title` to "<Page> · Orderly".

| Route | Page | Must contain |
|---|---|---|
| `/login` | Sign in | Email and Password fields with labels, "Sign in" button disabled until both are filled, inline error "Wrong email or password." (`role="alert"`), locked-account message, link to sign up, the public demo credentials. After sign-in go to `/dashboard`. |
| `/signup` | Create workspace | Name, Work email, Password (with show/hide toggle button), Workspace name, a required "I accept the terms" checkbox, client validation with inline errors and an error summary at the top linking to fields. |
| `/dashboard` | Dashboard | Heading "Dashboard"; four stat cards (customers, open orders, revenue this month, tasks due) that show skeletons and then values; "Sales report" panel that loads for about 3 seconds with a spinner (`role="progressbar"`) then shows a small table; a status badge that polls `reports/status` every second until "Ready"; rates and weather widgets; a "Recent orders" list. |
| `/customers` | Customers | Table with columns: select checkbox, Name (link), Company, Email, Country, Status (badge), Tier, Created. Server-side sort by clicking column header buttons (`aria-sort` on the `th`), search box (label "Search customers", debounced 300 ms), Status and Tier `select` filters, Country custom combobox (ARIA combobox with listbox), pagination ("Previous", "Next", "Page 1 of 6", page size select), row count text ("Showing 1 to 10 of 60 customers"), select-all checkbox, bulk action bar (Activate, Deactivate, Delete with confirm dialog), "Export CSV" button (download), "New customer" link, per-row actions menu button ("Actions for <name>") with Edit, Delete. Empty state "No customers match your filters." |
| `/customers/new`, `/customers/:id/edit` | Customer form | Text, email, tel inputs; Country combobox; Status radio group; Tier select; Notes textarea with a character counter (max 500); "Newsletter" switch (`role="switch"`); Save and Cancel; server errors shown inline (duplicate email); success toast "Customer saved"; unsaved-changes guard using `beforeunload` plus an in-app confirm dialog on navigation. |
| `/customers/:id` | Customer detail | Details as a definition list; tabs (Overview, Orders, Files) as an ARIA tablist; Files tab: file input (multiple), a drag-and-drop zone, size-limit error, list of attachments each with Download and Remove; Delete customer button using a native `confirm()`; a "Copy email" button (clipboard) with a tooltip. |
| `/orders` | Orders | Table with status filter tabs, priority badges, due date shown relative ("Due in 3 days", "Overdue by 2 days") and absolute in a `title`; row link to detail; "New order". |
| `/orders/new`, `/orders/:id` | Order form and detail | Customer autocomplete (type to search, async results); line items: product select, quantity number input with plus and minus buttons, remove line, "Add line"; computed subtotal and total; Due date: a custom calendar date picker (grid with `role="grid"`, month navigation) plus a native `input type="date"` for "Ship after"; Priority radio group; Gift wrap checkbox; a range slider for "Discount %" (0 to 20); Note; Place order shows an HTML `<dialog>` confirmation ("Place order?" with Cancel and Place order); after success a toast that disappears after 4 seconds and the order number in a heading; status actions (Mark paid, Mark shipped, Cancel order: native `prompt()` asking for a reason); "Open invoice" opens `/api/orders/:id/invoice` in a new tab; "Download PDF". |
| `/tasks` | Tasks board | Three columns (To do, Doing, Done), cards draggable with HTML5 drag and drop between columns and reorderable within a column; each column is a `list` with a heading and a count; keyboard alternative: a "Move to..." menu on each card; "Add task" inline form; a second "Priorities" sortable list that uses pointer events only (no HTML5 DnD). |
| `/playground` | Playground index | Links to the teaching pages below. Each is small and self-contained. |
| `/playground/locators` | Locators practice | Same-named buttons in different regions (to teach scoping and strictness), elements findable only by role, label, placeholder, alt text, title, test id (one of each), a list of product cards each with an "Add to cart" button, hidden duplicates (to teach visible-only matching), a nested structure with repeated text. Test ids here: `data-testid` on three cards only. One section uses a custom test attribute `data-qa`. |
| `/playground/inputs` | Inputs practice | Every input type: text, password, number, textarea, select, multi-select, checkbox group, radio group, switch, slider, color, file, contenteditable rich-text box with Bold and Italic buttons, a field that formats as you type (card-style grouping, used to teach `pressSequentially`), keyboard shortcut area (shows last shortcut pressed, e.g. Control+K opens a command palette dialog). |
| `/playground/waiting` | Waiting practice | Button that becomes enabled after 3 s; element that appears after a random 1 to 4 s; element that moves for 1 s before settling (not stable); button covered by an overlay for 2 s; a region made `inert` for 2 s; a late-hydrated button that ignores clicks for the first 2 s after load; a list that loads more on scroll (infinite scroll, 200 items) and a virtualized list of 10,000 rows. |
| `/playground/dialogs` | Dialogs practice | Buttons that trigger `alert`, `confirm`, `prompt` and show the result in text; a page-leave guard toggle (`beforeunload`); HTML modal, nested modal, side drawer; toasts: success, error, and one that vanishes after 1.5 s. |
| `/playground/frames` | Frames practice | A same-origin iframe with a "payment form" (card name field and Pay button) that posts a message back to the parent ("Payment accepted"); a nested iframe two levels deep with a button; an iframe inside an open shadow root. Frame documents are served by the app (`/frames/*`). |
| `/playground/windows` | Tabs and popups | Link with `target="_blank"`, a button using `window.open` to a small help page, an "OAuth-style" popup that returns a value to the opener and closes. |
| `/playground/shadow` | Web components | A custom element with an open shadow root containing a button and input, nested shadow roots, one closed shadow root, a slot example. |
| `/playground/mouse` | Mouse practice | Hover menu, tooltip on hover and on focus, context menu on right click, double-click to edit a label, a drawing canvas (to teach manual mouse moves), a drop zone that accepts files dragged from outside. |
| `/playground/downloads` | Downloads practice | Download via link (`download` attribute), via Blob created in the page, a generated text report, and a download that starts 2 s after clicking. |
| `/playground/broken` | Broken page | Logs `console.error` and `console.warn`, throws an uncaught error 1 s after load, requests an image that 404s and an API call that 500s. Used for page events and the trace viewer. |

Auth guard: any app route without a session redirects to `/login?next=<path>`. Playground pages require sign-in too
(so every test needs auth, which is realistic), except `/playground/locators`, which is public for the very first lessons.

## Acceptance for slice 1

1. `npm ci && npm start` in `app/` serves the app on port 4100 on a clean machine with Node 22.
2. `npm test` in `app/` runs API tests with `node:test`: auth, customers CRUD with sort, filter, pagination, 409, 412,
   422, roles, test endpoints, switches. All pass.
3. `npm run typecheck` and `npm run lint` pass.
4. `GET /api/openapi.json` is generated from the route definitions and validates as OpenAPI 3.1.
5. Every page above renders with no console errors (except the broken page) and no accessibility-tree surprises:
   each interactive element has a role and an accessible name.
6. `app/README.md` documents how to run it, the public test credentials, the test endpoints and the switches.

## Built: second factor, passkeys, live feed, service worker, GraphQL

Added for course lectures 20.7, 21.8, 25.1, 25.3, 28.7 and 29.4. All of it is additive and off the main flows:
no existing route, label, accessible name, test id or seed row changed (the sign-in page looks the same until a
TOTP user has typed a correct password). API shapes are in `/api/docs`.

| Feature | How it is reached | Contract |
|---|---|---|
| TOTP second factor | Demo user `totp@orderly.test` / `orderly123` (admin of "Demo Company", added to existing databases too). Test secret, public: `ORDERLYTOTPDEMOSECRETFORTESTS234` (base32) | RFC 6238: HMAC-SHA-1, 6 digits, 30 s, one step of drift either way. `POST /api/auth/login` answers **202** `{ secondFactor: "totp", challenge }` and sets no cookie; `POST /api/auth/login/totp` `{ challenge, code }` signs in (200, same shape as login), 401 `invalid_code` ("Wrong code."), 401 `challenge_expired` after 5 minutes, after use, or after 5 wrong codes. `/login` then shows "Authentication code" and a "Verify" button; error "Wrong code. Try again." (`role="alert"`) |
| Passkeys (WebAuthn) | `/account/passkeys` (signed in): "Add a passkey" button, optional "Passkey name (optional)" field, table "Your passkeys" with "Remove <name>" buttons. `/login/passkey` (public): "Use a passkey" button | `GET /api/passkeys`, `POST /api/passkeys/register/options`, `POST /api/passkeys/register`, `DELETE /api/passkeys/:id`, `POST /api/auth/passkey/options`, `POST /api/auth/passkey`. Relying party id = the host name the app is opened on (`localhost`), origin = the app's origin, discoverable credentials (no email needed), attestation `none`, user verification preferred. After a passkey sign-in the page stores `{ email, name, at }` in IndexedDB (`orderly-device`, store `device`, key `last-passkey`) and shows "Last passkey sign-in on this device: <email>" (`data-testid="last-passkey"`): the one thing Orderly keeps in IndexedDB |
| Live order feed (WebSocket) | `/playground/live` "Live orders" (signed in) | `ws://<host>/api/live/orders`, session cookie or `?token=`; 401 without. Client sends `{"type":"subscribe","channel":"orders"}` (and `{"type":"unsubscribe"}`); server answers `{"type":"subscribed","channel":"orders"}`, then every `ORDERLY_LIVE_INTERVAL_MS` (2000) `{"type":"order","order":{number,customer,total,status,placedAt}}`. Orders are simulated from the workspace's customers, never stored, numbers never repeat (`ORD-9001` up). Page: status "Feed: Connecting... / Live / Paused / Disconnected" (`role="status"`, name "Feed status"), "Pause feed" / "Resume feed", list "Live order feed" newest first ("ORD-9001", customer, total), "N orders received", empty text "Waiting for orders..." |
| Service worker page | `/offline/` "Offline catalog" (public, static, outside the SPA; linked from the Playground) | Worker `/offline/sw.js`, scope `/offline/`. Install caches `/offline/`, `/offline/offline.js`, `/offline/offline.css`; activate claims open pages. Network first for `/offline/*` and `GET /api/store/products`; on network failure the cached copy, with header `x-orderly-source: cache`. Page texts: "Service worker: active" (`role="status"`), "Catalog loaded from the network." or "You are offline. Showing the saved catalog.", table "Catalog" (8 products by name), "Network: online / offline" |
| GraphQL endpoint | `POST /api/graphql` `{ query, variables?, operationName? }`, cookie or bearer; SDL at `GET /api/graphql/schema` | Queries `me`, `workspace`, `customers(q, status, tier, page, pageSize)`, `customer(id)` (with `orders`), `products(q, category)`, `stats`; mutation `updateCustomerStatus(id, status)` (manager or admin). Invalid query or resolver error: **200** with `errors` (resolver errors carry `extensions.code`: `FORBIDDEN`, `NOT_FOUND`, `BAD_USER_INPUT`). No session: 401, body not a GraphQL request: 400, both as `{ errors: [...] }` |
| GraphQL page | `/playground/graphql` "GraphQL directory" (signed in) | Three named operations on load: `Viewer`, `DirectoryStats`, `Customers` (and `Customers` again on "Search"). Texts: "Signed in as <name> (<Role>) in <workspace>" (`data-testid="gql-viewer"`), "<n> customers (<n> active), <n> open orders, <n> products" (`data-testid="gql-stats"`), "<n> customers found", table "Directory customers", empty state "No customers found.", errors in `role="alert"` |

Packages added (pinned): `ws` (WebSocket server), `graphql` (graphql-js), `@simplewebauthn/server` and
`@simplewebauthn/browser` (WebAuthn). TOTP uses `node:crypto` only.

## Later slices (design for them, do not build yet)

SSE notifications, i18n (English, German, one right-to-left language),
responsive layout with a hamburger menu, visual gallery with `?bug=n` switches, clean and broken accessibility pages,
cookie banner and A/B cookie, geolocation "nearest warehouse", session expiry dialog,
in-app mailbox for forgot-password, audit log page, Dockerfile and optional hosted deployment.

Built ahead of its slice: the buggy build (`?build=buggy` or the `x-orderly-build: buggy` header; `server/src/build.ts`,
`server/test/build.test.ts`, README "The buggy build"). Off by default; routes, labels and test ids unchanged.
