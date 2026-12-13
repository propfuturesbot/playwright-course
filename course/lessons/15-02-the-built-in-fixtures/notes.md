# 15.2 The built-in fixtures

- **Type:** demo
- **Code:** `built-in-fixtures.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

The five built-in fixtures, each asked for by a test that needs it: `page` opens Orderly's sign-in form,
`request` checks `/api/health` without any browser page, `browserName` lets a test branch on the browser, and two
tests in a group use `context` and `browser` to show isolation: the first sets a cookie in its context, the
second gets a brand-new context with no cookies, while the `browser` behind both is the same shared process. The
fixture steps of the run show that a test only gets what it asks for: the `request` test starts no browser.

## Commands on camera

```sh
npx playwright test built-in-fixtures.spec.ts --workers=1
npx playwright test built-in-fixtures.spec.ts --workers=1 --trace on
npx playwright show-report
```

Real result of the first command on 2026-12-12:

```text
Running 5 tests using 1 worker

  ✓  1 [chromium] › …/built-in-fixtures.spec.ts:3:1 › page: the sign-in form (86ms)
  ✓  2 [chromium] › …/built-in-fixtures.spec.ts:10:1 › request: no browser page at all (9ms)
running on chromium
  ✓  3 [chromium] › …/built-in-fixtures.spec.ts:16:1 › browserName: branch on the browser (0ms)
  ✓  4 [chromium] › …/built-in-fixtures.spec.ts:24:3 › one browser, a new context per test › first test leaves a mark (53ms)
browser 160.0.8195.19
  ✓  5 [chromium] › …/built-in-fixtures.spec.ts:32:3 › one browser, a new context per test › second test sees none of it (3ms)

  5 passed (897ms)
```

The fixture steps of the same run (printed by a throwaway reporter, not part of the lesson):

```text
TEST page: the sign-in form          Fixture "browser", "context", "page"
TEST request: no browser page at all Fixture "request"
TEST browserName: branch on ...      (no fixture steps)
TEST first test leaves a mark        Fixture "context", "page"
TEST second test sees none of it     Fixture "context"
```

`browser` is set up once, in the first test of the worker, and reused; `context` is set up and torn down for
every test that asks for it. TODO(recording): the trace viewer showing a fresh context per test.

## Deliberate failure

None.

## VERIFY

- Resolved: built-in fixtures `page` (Page), `context` (BrowserContext), `browser` (Browser, shared across tests),
  `browserName` (string), `request` (APIRequestContext, isolated per test) (test-fixtures, research/01 line 353;
  the Fixtures class lists exactly these five properties, line 1309).
- Resolved: `await expect(response).toBeOK()` (test-assertions); `context.addCookies`, `context.cookies`,
  `browser.version()` (BrowserContext and Browser API).
- Resolved: page facts from the running app: on /login the "Sign in" button is disabled until both fields are
  filled; `GET /api/health` returns `{ status: "ok", version }`.
- Open (recording): a headed run showing no browser window for the request test; the trace viewer.
