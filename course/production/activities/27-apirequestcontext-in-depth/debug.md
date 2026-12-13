# Debugging session 27: Signed in, but the API says 401

## The situation

The test should prove that the API agrees with the browser about who is signed in: the browser is signed in as the
viewer and the dashboard is open, so `GET /api/me` should answer 200 with the viewer's email. It answers 401
"Sign in to continue." on every run, even though the dashboard loads fine.

## Your task

Find out why the API call is not signed in, and fix the test. Run against a local Orderly:

```sh
cd ~/Documents/playwright-course
ORDERLY_PORT=4254 npx playwright test -c course/production/activities 27-apirequestcontext-in-depth/debug/broken.spec.ts
```

Do not look at `fixed.spec.ts` until you have your own fix.

## Broken test

```ts
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  // Sign in without the form: the cookie lands in the browser.
  const login = await page.request.post('/api/auth/login', {
    data: { email: 'viewer@orderly.test', password: 'orderly123' },
  });
  expect(login.ok()).toBe(true);
  await page.goto('/dashboard');
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
});

// The API should agree with the browser about who is signed in.
test('the API knows the signed-in viewer', async ({ page, request }) => {
  const response = await request.get('/api/me');

  await expect(response).toBeOK();
  expect((await response.json()).user.email).toBe('viewer@orderly.test');
});
```

## Hints

1. The failure prints the request headers. Is there a `cookie` header on the `GET /api/me`?
2. The sign-in used `page.request`; the check used `request`. Do they share a cookie jar?
3. Which request context shares cookies with the browser context, and which ones are isolated?

## Questions

1. Why does the dashboard load while the API call is refused?
2. Name two ways to send a request with an empty cookie jar, and say when you would want that.
3. If you needed the `request` fixture signed in as the viewer, which two options from this section could you use?

## Solution

```diff
-test('the API knows the signed-in viewer', async ({ page, request }) => {
-  const response = await request.get('/api/me');
+test('the API knows the signed-in viewer', async ({ page }) => {
+  const response = await page.request.get('/api/me');
```

`page.request` shares the browser context's cookie jar: it sends the context's cookies and applies `Set-Cookie`, so
the viewer's `orderly_session` cookie travels with the call. The `request` fixture is isolated per test, with its own
empty jar, so the same call has no cookie and Orderly answers 401 (Lecture 27.4).

## Answers to the questions

1. The browser context holds the session cookie from the sign-in, so the page is signed in. The `request` fixture
   is a separate context with its own empty cookie jar (Lecture 27.4).
2. The `request` fixture and `request.newContext({ baseURL })`; both got 401 in the lesson. Use them for tests that
   must not inherit a signed-in browser, such as checking that a call without credentials is refused, and dispose a
   context you create yourself (Lecture 27.4).
3. Log in through the `request` fixture itself, which sets the cookie in its own jar (Lecture 27.5), or send the
   token as `Authorization: Bearer <token>` with per-call `headers` or `extraHTTPHeaders` (Lecture 27.1).

## Verified runs

2026-12-13, Playwright 1.66.0, chromium, Orderly on port 4254 (in-memory database, seed date 2026-01-15).

Broken (no `cookie` header in the request):

```text
    Error: expect(response).toBeOK() failed
    Call log:
    → GET http://localhost:4254/api/me
      user-agent: Mozilla/5.0 ... Chrome/160.0.8195.19 Safari/537.36
      accept: */*
      accept-encoding: gzip,deflate,br
    ← 401 Unauthorized
    ...
    Response text:
    {"error":{"code":"unauthorized","message":"Sign in to continue."}}

  1 failed
```

Fixed, `--repeat-each=3`:

```text
  3 passed (1.4s)
```
