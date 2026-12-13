# 21.6 Why did my route not fire? Globs, hidden headers and service workers

- **Type:** demo
- **Code:** `route-not-firing.spec.ts`
- **Playwright:** 1.66.0

PARTLY DONE (2026-12-12): the glob, RegExp and header parts are built and verified. The service-worker part is not
in this spec: Orderly's service worker page (`/offline/`) was added on 2026-12-13, after it was written (see Open).

## What it demonstrates

Why a route handler stays silent. Each test counts how often a pattern fires while Orderly's customers page loads
`GET /api/customers?page=1&pageSize=10&sort=name&order=asc`. `**/api/customers` fires 0 times, because a glob must
match the whole URL, query string included. `**/api/customers?**` fires once: `?` is only a literal question mark
and `**` matches the rest. `*/api/customers?**` fires 0 times, because `*` stops at a slash. A regular expression
handles anything harder. The last test shows a header the network stack owns: a `cookie` header passed to
`route.continue()` is ignored in favour of the cookie store, so the user stays signed in.

## Commands on camera

```sh
npx playwright test route-not-firing.spec.ts
npx playwright test route-not-firing.spec.ts --ui
```

Real result on 2026-12-12 (`python3 course/tools/verify-lesson.py`, chromium): `5 passed (1.5s)`, VERIFY PASS.
UI mode was not opened here. TODO(recording): the failing-then-passing glob in UI mode.

## Deliberate failure

None.

## VERIFY

- Resolved: https://playwright.dev/docs/network via research/01-playwright-docs.md (glob patterns): `*` matches
  no `/`, `**` matches anything, `?` matches only a literal `?`, the glob must match the entire URL, use a RegExp
  for complex cases. Headers owned by the network stack (`Cookie`, `Host`, `Accept-Encoding`, `Content-Length`,
  `Sec-Fetch-*`) are not reliably present in `request.headers()` and cannot be overridden; a `cookie` header passed
  to `route.continue()` is ignored in favour of the cookie store. Redirects call the handler once.
- Resolved: in Chromium on 1.66.0 the handler's `route.request().headers()` DID contain `cookie` (a first draft
  asserting it was missing failed on 2026-12-12). "Not reliably present" means you cannot count on it either way;
  do not say "the cookie is never there" on camera.
- Resolved: from the running app: the customers page's first data call is
  `/api/customers?page=1&pageSize=10&sort=name&order=asc`; the session cookie is `orderly_session`.
- Open (unblocked 2026-12-13): Orderly now has a service worker page, `/offline/` "Offline catalog" (worker
  `/offline/sw.js`, app/SPEC.md "Built"; used in 25.1 and 25.4). `serviceWorkers: 'block'` and a mock "doing
  nothing" because the worker answers first can now be shown on it; not added to this spec yet.
- Open: Orderly has no HTTP redirect to show "redirects call the handler once".
