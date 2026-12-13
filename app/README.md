# Orderly

Orderly is a small online store with its back office (customers, products, orders, tasks) that exists to be tested.
It is the app under test for the Playwright course. One Node process serves the API and the web app on one port.
The contract is in [SPEC.md](SPEC.md); the exact API shapes are in [server/CONTRACT-NOTES.md](server/CONTRACT-NOTES.md).

## Run it

You need Node.js 22 or newer. Nothing else: the database is the built-in `node:sqlite`.

```sh
npm ci
npm start
```

Open <http://localhost:4100>. `npm start` builds the web app first when `web/dist` is missing.
The commands are the same on macOS, Windows and Linux.

| Command | What it does |
|---|---|
| `npm start` | Build the web app if needed, then serve API and web app on port 4100 |
| `npm run dev` | API server in watch mode plus the Vite dev server (open the address Vite prints; it proxies `/api`) |
| `npm run build` | Build the web app into `web/dist` |
| `npm test` | API tests (`node:test`, in-memory database, no browser) |
| `npm run typecheck` | TypeScript check of server and web |
| `npm run lint` | ESLint for server and web |

To rebuild the web app after a change, run `npm run build` and restart.

## Storefront and back office

Orderly has two halves. The public **store** needs no sign-in: `/` (landing page), `/shop` (catalog; `?q=`,
`?category=furniture`, `?sort=price-asc`, `?page=2`), `/shop/<SKU>` (product page, for example `/shop/FUR-002`),
`/cart`, `/checkout` and `/order-confirmed/<order number>`. The cart lives in localStorage `orderly.cart`.
Checkout takes test cards only: `4242 4242 4242 4242` is paid, `4000 0000 0000 0002` is declined; any future
expiry and any three digits. A paid web order appears in the **back office** (`/dashboard`, `/customers`,
`/orders`, `/tasks`, and the Playground) with status Paid. The theme switch (light, dark, system) is stored in
localStorage `orderly.theme` and applied before the first paint.

## Sign in

The default workspace "Demo Company" is created on first start. These credentials are public test data.

| Email | Password | Role |
|---|---|---|
| `admin@orderly.test` | `orderly123` | admin: can do everything |
| `manager@orderly.test` | `orderly123` | manager: can create and edit, cannot delete customers |
| `viewer@orderly.test` | `orderly123` | viewer: can only read |
| `locked@orderly.test` | `orderly123` | locked: sign-in answers 423 |
| `totp@orderly.test` | `orderly123` | admin with a second factor: after the password, a 6-digit TOTP code |

The TOTP user's secret is public test data: `ORDERLYTOTPDEMOSECRETFORTESTS234` (base32; SHA-1, 6 digits,
30 seconds, the defaults of every authenticator app). Add it to an authenticator app to sign in by hand, or compute
the code in a test. The API side: `POST /api/auth/login` answers 202 with `{ "secondFactor": "totp", "challenge" }`,
then `POST /api/auth/login/totp` with `{ "challenge", "code" }` signs in.

## Ports and addresses

| Address | What |
|---|---|
| `http://localhost:4100` | The web app |
| `http://localhost:4100/api/...` | The API |
| `http://localhost:4100/api/docs` | API docs (self-hosted, no CDN) |
| `http://localhost:4100/api/openapi.json` | OpenAPI 3.1 document, generated from the route definitions |
| `http://localhost:5173` | Vite dev server, only with `npm run dev` |

By default the server listens on the loopback addresses only (`127.0.0.1` and `::1`), so it is not reachable from
other machines. Set `HOST=0.0.0.0` to change that, for example inside a container.

## Environment variables

| Variable | Default | Meaning |
|---|---|---|
| `PORT` | `4100` | Port of the server |
| `HOST` | loopback only | Address to listen on, for example `0.0.0.0` |
| `ORDERLY_DB` | `.data/orderly.db` | Database file (relative to this folder), or `:memory:` for a database that is gone on exit |
| `ORDERLY_SEED_DATE` | today (UTC) | Pins the seed day, for example `2026-01-15`. Set it in CI and for visual tests so every seeded date is the same on every run |
| `ORDERLY_WEB_DIST` | `web/dist` | Absolute path of a built web app to serve instead, for example a second server on a scratch build. A relative path is refused |
| `ORDERLY_TEST_API` | on | `0` turns off the test endpoints and the delay and fault switches |
| `ORDERLY_REPORT_DELAY_MS` | `3000` | How long `GET /api/reports/sales` takes |
| `ORDERLY_REPORT_READY_MS` | `4000` | How long `GET /api/reports/status` says `running` |
| `ORDERLY_LIVE_INTERVAL_MS` | `2000` | How often the live order feed sends a made-up order |

The database lives in `.data/`, which is ignored by git. Delete that folder to start from scratch.

## API in short

Every endpoint is under `/api` and speaks JSON. Errors look like
`{ "error": { "code": "validation_error", "message": "Validation failed.", "fields": { "email": "..." } } }`.
The web app signs in with an HttpOnly cookie (`orderly_session`). API clients can send the `token` from the login
response as `Authorization: Bearer <token>`. Both work on every endpoint.

```sh
curl -s -X POST http://localhost:4100/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@orderly.test","password":"orderly123"}'
```

The full list with request and response shapes is at `/api/docs`.

## Test endpoints

These exist so that tests can set up and clean up their own data. They are on unless `ORDERLY_TEST_API=0`.

| Method and path | Auth | What it does |
|---|---|---|
| `POST /api/test/workspaces` | none | Creates a fresh seeded workspace. Returns `{ workspace, users: { admin, manager, viewer } }`; each user has `email`, `password` and a ready `token`. Optional body: `{ "name": "..." }` |
| `POST /api/test/reset` | any role | Puts the caller's workspace back to the exact seed. Users and tokens stay valid |
| `DELETE /api/test/workspace` | any role | Deletes the caller's workspace with its users and sessions. The default workspace answers 409 |

Every seeded workspace has the same data: 60 customers (`cus_001` to `cus_060`), 24 products in 4 categories,
40 orders (`ORD-1001` to `ORD-1040`) across all statuses, 9 tasks (3 per column), 3 users (one per role) and
2 attachments on the first customer. Ids and values are fixed. Dates are fixed offsets from the **seed day**: the UTC
date on which the workspace was seeded or reset, or `ORDERLY_SEED_DATE` when that is set. So on a normal day the
orders list shows a spread (overdue by 10, 3 and 1 days, due today, tomorrow, in 3, 7, 14 and 30 days) and the
dashboard has revenue this month, while `ORDERLY_SEED_DATE=2026-01-15` gives exactly the same data on every run.
The default workspace keeps the dates of the day it was first started; `POST /api/test/reset` moves it to today.

```sh
curl -s -X POST http://localhost:4100/api/test/workspaces
```

## Passkeys, live feed, offline page and GraphQL

| Where | What |
|---|---|
| `/account/passkeys` | Signed in: "Add a passkey" registers a WebAuthn passkey for the current user (relying party id: the host name, `localhost`) |
| `/login/passkey` | "Use a passkey": sign in with a registered passkey, no email or password. Remembers the last account in IndexedDB |
| `/playground/live` | "Live orders": a WebSocket feed at `ws://localhost:4100/api/live/orders` (session cookie or `?token=`). Send `{"type":"subscribe","channel":"orders"}`; a made-up order arrives every 2 seconds (`ORDERLY_LIVE_INTERVAL_MS`) |
| `/offline/` | "Offline catalog": a static page whose service worker (`/offline/sw.js`, scope `/offline/`) caches the page and the catalog, so a reload works offline. Cached answers carry `x-orderly-source: cache` |
| `POST /api/graphql` | GraphQL over the same data. Body `{ "query", "variables", "operationName" }`. An invalid query answers **200** with `errors`. The schema: `GET /api/graphql/schema` |
| `/playground/graphql` | "GraphQL directory": reads through GraphQL with the operations `Viewer`, `DirectoryStats` and `Customers` |

```sh
curl -s -X POST http://localhost:4100/api/graphql \
  -H "Authorization: Bearer <token>" -H "Content-Type: application/json" \
  -d '{"query":"{ customers(pageSize: 2) { total items { name } } }"}'
```

## Delay and fault switches

Two request headers change how any `/api` call behaves. They work only while the test API is on.

| Header | Effect |
|---|---|
| `x-orderly-delay: <ms>` | The response is delayed by that many milliseconds (at most 10000) |
| `x-orderly-fail: <status>` | The call fails with that status (400 to 599) and does nothing else |

```sh
curl -i -H "x-orderly-delay: 2000" http://localhost:4100/api/health
curl -i -H "x-orderly-fail: 503" http://localhost:4100/api/health
```

The web app sends the same headers on its own calls when these keys exist in `localStorage`:
`orderly.delay` and `orderly.fail`. In the browser console:

```js
localStorage.setItem('orderly.delay', '2000'); // every API call of the UI now takes 2 seconds longer
localStorage.removeItem('orderly.delay');
```

## The buggy build

The same Orderly with planted defects, for the capstone (course section 53) and the triage lessons. It is off unless a
request asks for it, so the normal build never changes:

| How | Effect |
|---|---|
| `x-orderly-build: buggy` request header | That call runs on the buggy build. A Playwright project sets it with `use.extraHTTPHeaders`, which covers the page and the `request` fixture. |
| `?build=buggy` on a page URL | Sets the `orderly_build` cookie, so the web app's own calls run on the buggy build until a page is opened with `?build=normal`. |

The defects are not listed: finding them is the exercise. Every route, label and test id is the same on both builds.

## Layout

| Folder | Content |
|---|---|
| `server/` | API, database and seed (TypeScript, Hono, zod, `node:sqlite`, `ws`, `graphql`, `@simplewebauthn/server`); tests in `server/test/` |
| `web/` | The single-page app (React, Vite), built to `web/dist` |
| `scripts/` | Node scripts behind the root npm scripts (no shell syntax) |
| `.data/` | The database file (created on first start, ignored by git) |

## Licence

MIT. All names, companies and emails in the seed data are invented.
