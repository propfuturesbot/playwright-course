# 20.4 Log in through the API

- **Type:** demo
- **Code:** `auth-files.ts`, `ui-auth.setup.ts`, `api-auth.setup.ts`, `api-setup.config.ts`, `orders.test.ts`, `api-fixtures.ts`, `api-worker.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

The login form is tested once, in its own spec; setup only needs the cookie. `api-auth.setup.ts` uses the
`request` fixture: one `POST /api/auth/login`, a `toBeOK()` check, then `request.storageState({ path })`. Storage
state is the same format for a request context and a browser context, so `orders.test.ts` starts signed in with no
login page ever shown. `ui-auth.setup.ts` keeps the UI way next to it only to compare the two durations in the
report. `api-fixtures.ts` is the worker-fixture version: `request.newContext({ storageState: undefined })` makes
an isolated context, logs in a fresh workspace's manager, saves the state and is disposed.

`orders.test.ts` is named `*.test.ts` because it needs this lesson's config; the root config collects only
`*.spec.ts`. `api-worker.spec.ts` runs under the root config.

## Commands on camera

```sh
npx playwright test -c course/lessons/20-04-log-in-through-the-api/api-setup.config.ts
npx playwright show-report
npx playwright test api-worker.spec.ts
```

Real results on 2026-12-12, chromium:

- The lesson config (run while holding the port-4100 lock, `--reporter=list`): `3 passed (1.2s)`;
  `log in through the API (50ms)`, `log in through the UI (180ms)`, then `opens the orders list signed in (90ms)`.
  The two durations change from run to run; read them from the real recording.
- `python3 course/tools/verify-lesson.py` (root config, runs `api-worker.spec.ts`): `1 passed (925ms)`,
  VERIFY PASS.

TODO(recording): the report with both setup durations, and the trace's Network tab showing the login request.

## Deliberate failure

None.

## VERIFY

- Resolved: https://playwright.dev/docs/auth via research/01-playwright-docs.md (authenticate via API): a setup test
  with the `request` fixture, `request.post(...)`, then `request.storageState({ path: authFile })`; the worker
  variant with `request.newContext({ storageState: undefined })` and `context.dispose()`. The docs post a `form`;
  Orderly's login takes JSON, so we send `data`.
- Resolved: https://playwright.dev/docs/api-testing via research/01-playwright-docs.md: storage state "is
  interchangeable between `BrowserContext` and `APIRequestContext`"; `request.newContext()` makes an isolated
  context with its own cookie jar. `expect(response).toBeOK()` is in the assertion list.
- Resolved: Orderly's `POST /api/auth/login` takes `{ email, password }` and sets the `orderly_session` cookie
  (app/README.md and app/SPEC.md); `POST /api/test/workspaces` returns `users.manager.email` and `.password`.
- Resolved: `request.newContext()` gets `baseURL` from `test.info().project.use.baseURL`; it does not read the
  config's `use` by itself.
