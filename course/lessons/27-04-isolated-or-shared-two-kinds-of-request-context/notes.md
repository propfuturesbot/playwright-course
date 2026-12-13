# 27.4 Isolated or shared: two kinds of request context

- **Type:** demo
- **Code:** `two-contexts.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

The browser is signed in as the viewer (the course's `signIn` helper puts the session cookie into the browser
context) and the dashboard is open. The same `GET /api/me` is then sent three ways: through `page.request`, which
shares the browser's cookie jar, so it is answered 200 as the viewer; through `request.newContext({ baseURL })`
created in the test, which has its own empty jar, so it gets 401, and is then disposed; and through the `request`
fixture, which is isolated too.

## Commands on camera

```sh
npx playwright test two-contexts.spec.ts
npx playwright test two-contexts.spec.ts --ui
```

Real result on 2026-12-12, `python3 course/tools/verify-lesson.py` (chromium, fresh Orderly): `3 passed (908ms)`, VERIFY PASS (200 through `page.request`, 401 twice).

## Deliberate failure

None.

## VERIFY

- Resolved: https://playwright.dev/docs/api-testing via research/01-playwright-docs.md: `browserContext.request` /
  `page.request` share cookies with the browser context ("sends `Cookie`, applies `Set-Cookie`"), while
  `apiRequest.newContext()` has its own cookie jar; the `request` fixture is "isolated per test" (fixtures table).
- Resolved: https://playwright.dev/docs/api/class-apirequest lists `newContext` options including `baseURL`;
  `dispose()` is on APIRequestContext.
- Open: the DevTools Application panel with the session cookie is recorded by a person.
