# 25.1 Service workers

- **Type:** demo
- **Code:** `service-worker.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Orderly's "Offline catalog" (`/offline/`, a static page outside the single-page app) registers the service worker
`/offline/sw.js` with scope `/offline/`. The worker caches the page on install and answers the page and the catalog
API (`/api/store/products`) network first, falling back to its cache with the header `x-orderly-source: cache`.
The first test waits for `context.waitForEvent('serviceworker')`, then for activation and control with the
docs' `navigator.serviceWorker.getRegistration()` / `controllerchange` recipe, goes offline with
`context.setOffline(true)`, reloads and sees "You are offline. Showing the saved catalog." with 8 products. The
second test lists the catalog requests seen by `context.on('request')`: one owned by the page and one owned by the
worker (`request.serviceWorker()`), and the page's response has `fromServiceWorker()` true. The third test mocks
only what the worker fetches: a `context.route` that fulfils when `route.request().serviceWorker()` is set.

## Commands on camera

```sh
npx playwright test course/lessons/25-01-service-workers
```

Real result on 2026-12-13 (chromium; Orderly from this commit on a free port, because port 4100 was held by
another process):

```text
  ✓  1 [chromium] › …/service-worker.spec.ts:21:1 › the catalog still loads offline (80ms)
  ✓  2 [chromium] › …/service-worker.spec.ts:45:1 › page requests and worker requests (54ms)
  ✓  3 [chromium] › …/service-worker.spec.ts:67:1 › mock only what the worker fetches (75ms)

  3 passed (512ms)
```

## Deliberate failure

None.

## VERIFY

- Resolved: research/01-playwright-docs.md, Service Workers (https://playwright.dev/docs/service-workers):
  Chromium-based browsers only; `context.waitForEvent('serviceworker')` fires before the worker controls the page,
  hence the activation wait; worker requests are reported on the context; `request.serviceWorker()`,
  `response.fromServiceWorker()`; only the worker-owned request is routable with `context.route`;
  `serviceWorkers: 'block'` to switch them off.
- Resolved: Orderly's page and worker are in `app/web/public/offline/` (`app/SPEC.md`, "Built" section).
- Resolved: the page loads its catalog only after the worker controls it, so in test 3 the first catalog request
  is already worker-owned and mocked (no reload needed).
- Open: DevTools Application panel and UI mode from the outline's "Real on screen" are not part of the recorded run.
