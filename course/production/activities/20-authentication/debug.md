# Debugging session 20: Saved before signed in

## The situation

The test signs in through Orderly's form once, saves the context's storage state, then opens a second context from that file and expects the dashboard. The login answer is made 1.5 s slow with Orderly's delay switch. The second context lands on the sign-in page every time.

## Your task

Find out why the test fails, fix `debug/broken.spec.ts` with the smallest change, and explain the cause in one or two
sentences. Run it from the repository root (the shared config starts Orderly for you):

```sh
cd ~/Documents/playwright-course
ORDERLY_PORT=4100 npx playwright test -c course/production/activities 20-authentication/debug/broken.spec.ts
```

Do not look at `fixed.spec.ts` until you have your own fix.

## Broken test

```ts
import { test, expect } from '@playwright/test';

test('log in once, reuse the saved state', async ({
  page, browser, baseURL,
}, testInfo) => {
  const authFile = testInfo.outputPath('user.json');
  // Orderly's delay switch: the login answer comes 1.5 s late.
  await page.route('**/api/auth/login', (route) =>
    route.continue({
      headers: { ...route.request().headers(), 'x-orderly-delay': '1500' },
    }));

  await page.goto('/login');
  await page.getByLabel('Email').fill('admin@orderly.test');
  await page.getByLabel('Password').fill('orderly123');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.context().storageState({ path: authFile });

  // A new context that starts from the saved file.
  const context = await browser.newContext({ baseURL, storageState: authFile });
  const second = await context.newPage();
  await second.goto('/dashboard');
  await expect(second).toHaveURL(/\/dashboard$/);
  await expect(second.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
  await context.close();
});
```

## Hints

1. Open the saved `user.json` in the test's output folder (or log `state.cookies`). Is `orderly_session` in it?
2. When does `click()` on "Sign in" return, and when does Orderly set the cookie?
3. Compare with the setup file in Lecture 20.2: what does it wait for before it saves?

## Questions

1. Why does the second context have no session, although the first page did sign in?
2. Why does the test use Orderly's delay switch at all? (The `page.route` with `route.continue({ headers })` that sets it is covered in Lecture 21.4; here it only slows the login answer.)
3. The fix waits for the URL. What else would be a reasonable thing to wait for before saving?

## Solution

```ts
  await page.getByRole('button', { name: 'Sign in' }).click();
  // Wait until signed in: the cookie is set, then save.
  await page.waitForURL('**/dashboard');
  await page.context().storageState({ path: authFile });
```

`storageState()` saves what the context holds at that moment. The click returns before the login answer arrives, so the file was written with no `orderly_session` cookie, and every context built from it starts signed out: `/dashboard` goes to `/login?next=%2Fdashboard` (Lectures 20.1, 20.2). The setup in Lecture 20.2 waits for `**/dashboard` before it saves; so does the fix.

## Answers to the questions

1. The state was saved before the login answer set the cookie. The second context loaded an empty state, so Orderly redirected it to the sign-in page (Lectures 20.1, 20.2).
2. Without it the race is usually lost and only sometimes won, depending on how fast the server answers. The delay makes the wrong order fail every time, the same idea as widening a race in Lecture 18.7.
3. A web-first assertion on something only a signed-in user sees, such as the "Dashboard" heading (Lecture 20.2 checks it in its tests). Anything that proves the sign-in finished works; a fixed sleep does not.

## Verified runs

2026-12-13, Playwright 1.66.0, Chromium, `ORDERLY_PORT=4253` (paths shortened). `broken.spec.ts`:

```text
Running 1 test using 1 worker
  ✘  1 20-authentication/debug/broken.spec.ts:3:1 › log in once, reuse the saved state (5.3s)
  1) 20-authentication/debug/broken.spec.ts:3:1 › log in once, reuse the saved state 
    Error: expect(page).toHaveURL(expected) failed
    Expected pattern: /\/dashboard$/
    Received string:  "http://localhost:4253/login?next=%2Fdashboard"
    Timeout: 5000ms
    Call log:
      - Expect "toHaveURL" with timeout 5000ms
        14 × locator resolved to <html lang="en">…</html>
           - unexpected value "http://localhost:4253/login?next=%2Fdashboard"
      21 |   const second = await context.newPage();
      22 |   await second.goto('/dashboard');
    > 23 |   await expect(second).toHaveURL(/\/dashboard$/);
         |                        ^
      24 |   await expect(second.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
      25 |   await context.close();
      26 | });
        at 20-authentication/debug/broken.spec.ts:23:24
  1 failed
    20-authentication/debug/broken.spec.ts:3:1 › log in once, reuse the saved state 
```

`fixed.spec.ts` with `--repeat-each=3`:

```text
Running 3 tests using 3 workers
  ✓  1 20-authentication/debug/fixed.spec.ts:3:1 › log in once, reuse the saved state (1.9s)
  3 passed (3.1s)
```
