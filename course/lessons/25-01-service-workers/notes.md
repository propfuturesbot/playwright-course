# 25.1 Service workers

- **Type:** demo
- **Code:** `app/SPEC.md`
- **Playwright:** 1.66.0

NOT DONE (2026-12-12). No lesson code exists yet. `app/SPEC.md` is named only because it shows what is missing; it is not
code for this lecture.

Orderly registers no service worker and has no offline-cache page: `app/SPEC.md` lists "service worker page"
under later slices; nothing in `app/web/src`, `app/web/public` or `app/server/src` mentions a service worker. A
service worker cannot be faked honestly from a lesson folder, because it must be served by the app's own origin.

## What it demonstrates

Planned: `context.waitForEvent('serviceworker')`, wait for activation, `browserContext.on('request')` with a
frame-owned and a worker-owned request, `response.fromServiceWorker()`, and a `context.route` that fulfils only when
`route.request().serviceWorker()` is set; the page loaded, taken offline and reloaded from the cache.

## Commands on camera

None yet. Nothing was run.

## Deliberate failure

None.

## VERIFY

- Resolved: the APIs are in research/01-playwright-docs.md, Service workers (Chromium-based browsers only).
- Open: build Orderly's service worker page, then write and verify this lesson.
