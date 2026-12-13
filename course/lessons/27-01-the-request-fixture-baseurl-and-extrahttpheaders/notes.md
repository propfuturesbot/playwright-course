# 27.1 The `request` fixture, `baseURL` and `extraHTTPHeaders`

- **Type:** demo
- **Code:** `playwright.config.ts`, `health.spec.ts`, `authorised.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

`health.spec.ts`: the built-in `request` fixture sends `GET /api/health` from Node.js with no page, and the path
is enough because `baseURL` is set in the repo's `playwright.config.ts`. `authorised.spec.ts`: `test.use` sets
`extraHTTPHeaders` for one file, so every request in it carries `Authorization: Bearer <token>`. The token comes
from the `ORDERLY_TOKEN` environment variable; when it is not set (the normal case, because every test run starts
a fresh in-memory Orderly whose tokens die with it) the option fixture signs in once and uses the fresh token.
The second test shows a per-call `headers` option winning over the file's header.

## Commands on camera

```sh
npx playwright test health.spec.ts authorised.spec.ts
npx playwright test health.spec.ts --trace on
npx playwright show-trace test-results/<test folder>/trace.zip
```

Real result on 2026-12-12, `python3 course/tools/verify-lesson.py` (chromium, fresh Orderly): `3 passed (688ms)`, VERIFY PASS. The trace was not opened here
(TODO(recording): the API call's trace with `show-trace`).

## Deliberate failure

None.

## VERIFY

- Resolved: https://playwright.dev/docs/api-testing via research/01-playwright-docs.md: `APIRequestContext`
  "sends HTTP(S) requests from Node.js without a page"; `baseURL` and `extraHTTPHeaders` in `use`, "can also be set
  with `test.use()`"; per-call `headers`.
- Resolved: `extraHTTPHeaders` is a test option (research/01 TestOptions property list), and `test.use` accepts a
  fixture function for an option (the `Fixtures` type in `@playwright/test` 1.66.0); the run proves the `request`
  fixture picks it up.
- Resolved: `/api/me` returns `{ user, workspace }`, 401 for a bad token (app/server/CONTRACT-NOTES.md, real run).
- Open: the trace of the API call is opened by a person (TODO(recording)).
