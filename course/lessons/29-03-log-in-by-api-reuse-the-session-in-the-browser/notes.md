# 29.3 Log in by API, reuse the session in the browser

- **Type:** demo
- **Code:** `auth-file.ts`, `login.setup.ts`, `api-login.config.ts`, `signed-in.test.ts`, `.gitignore`
- **Playwright:** 1.66.0

## What it demonstrates

A `setup` project signs in once with `request.post('/api/auth/login')` and saves the request context's state with
`request.storageState({ path })` under `playwright/.auth/`, a folder the repo's `.gitignore` already keeps out of
git. The `chromium` project loads that file as `storageState` and has `dependencies: ['setup']`, so every browser
test opens straight on `/dashboard` and `/customers`, and the browser context already holds the `orderly_session`
cookie. Storage state is the same format for a request context and a browser context.

The browser tests are named `*.test.ts` because they need this lesson's config; the repo config collects only
`*.spec.ts`. The run below was made with the lesson's config while holding the port-4100 lock.

## Commands on camera

```sh
npx playwright test -c course/lessons/29-03-log-in-by-api-reuse-the-session-in-the-browser/api-login.config.ts
npx playwright show-report
```

Real result on 2026-12-12 (the lesson config, run while holding the port-4100 lock, `--reporter=list`):
`4 passed (1.1s)`: `[setup] sign in once through the API (51ms)`, then the three `[chromium]` tests
(`opens straight on the dashboard (94ms)`, `the customers page needs no login either (84ms)`,
`the browser holds the session cookie (4ms)`). TODO(recording): the HTML report with the setup project first.

## Deliberate failure

None.

## VERIFY

- Resolved: https://playwright.dev/docs/auth via research/01: "Authenticate via API": a setup test with the
  `request` fixture, `request.post(...)`, then `request.storageState({ path: authFile })`; the `setup` project
  with `testMatch: /.*\.setup\.ts/`, and projects with `storageState` and `dependencies: ['setup']`.
- Resolved: the docs post a `form`; Orderly's login takes JSON only (a form body gets 415
  `unsupported_media_type`, real call 2026-12-12), so the code sends `data`.
- Resolved: `.gitignore` lists `playwright/.auth/`.
