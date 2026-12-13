# Debugging session 17: Signed in, then signed out

## The situation

The file has two tests that run in order in one worker. The first signs in as the manager, the second opens `/customers`. The author expected the second test to be signed in already, but it fails every time: it lands on the sign-in page.

## Your task

Find out why the test fails, fix `debug/broken.spec.ts` with the smallest change, and explain the cause in one or two
sentences. Run it from the repository root (the shared config starts Orderly for you):

```sh
cd ~/Documents/playwright-course
ORDERLY_PORT=4100 npx playwright test -c course/production/activities 17-isolation-parallelism-and-locks/debug/broken.spec.ts
```

Do not look at `fixed.spec.ts` until you have your own fix.

## Broken test

```ts
import { test, expect } from '@playwright/test';

// In order, in one worker: "so the second test is signed in".
test.describe.configure({ mode: 'default' });

test('sign in as the manager', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('manager@orderly.test');
  await page.getByLabel('Password').fill('orderly123');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
});

test('the customers page opens', async ({ page }) => {
  await page.goto('/customers');
  await expect(page).toHaveURL(/\/customers$/);
  await expect(
    page.getByRole('heading', { name: 'Customers' }),
  ).toBeVisible();
});
```

## Hints

1. Read the URL in the error. Where did Orderly send the second test?
2. Both tests ran in the same worker. Is that the same as running in the same browser context?
3. Lecture 17.1 shows what the second test finds in its cookies.

## Questions

1. Why does `mode: 'default'` (in order, one worker) not carry the sign-in over to the second test?
2. What would happen to the broken file if someone ran it with `fullyParallel` and four workers, and why is that a second reason not to chain tests?
3. Name two ways to give every test a signed-in page without one test depending on another.

## Solution

```ts
// Every test gets a fresh context, so every test signs in.
test.beforeEach(async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('manager@orderly.test');
  await page.getByLabel('Password').fill('orderly123');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
});
```

The `mode: 'default'` line is gone and both tests are independent. Every test gets a fresh browser context with no cookies and no local storage, even in the same worker (Lecture 17.1). The session cookie from the first test died with its context. `mode: 'default'` only controls order and worker placement (Lecture 17.4); it never shares a context. Each test now signs in for itself, so any order and any worker works.

## Answers to the questions

1. Order and worker placement are not state. Each test gets its own browser context, so the second test started with no cookies and Orderly redirected it to `/login?next=%2Fcustomers` (Lectures 17.1, 17.4).
2. The tests could run in different worker processes at the same time, so even module variables would not be shared (Lecture 17.2). Chained tests are what serial mode exists for, and serial mode is not recommended: on a failure the rest are skipped (Lecture 17.4).
3. A `beforeEach` that signs in (as in the fix), or a fixture that hands out a signed-in page (Section 15). Section 20 adds saved storage state, so the sign-in runs once and every new context starts signed in.

## Verified runs

2026-12-13, Playwright 1.66.0, Chromium, `ORDERLY_PORT=4253` (paths shortened). `broken.spec.ts`:

```text
Running 2 tests using 1 worker
  ✓  1 17-isolation-parallelism-and-locks/debug/broken.spec.ts:6:1 › sign in as the manager (189ms)
  ✘  2 17-isolation-parallelism-and-locks/debug/broken.spec.ts:14:1 › the customers page opens (5.1s)
  1) 17-isolation-parallelism-and-locks/debug/broken.spec.ts:14:1 › the customers page opens 
    Error: expect(page).toHaveURL(expected) failed
    Expected pattern: /\/customers$/
    Received string:  "http://localhost:4253/login?next=%2Fcustomers"
    Timeout: 5000ms
    Call log:
      - Expect "toHaveURL" with timeout 5000ms
        14 × locator resolved to <html lang="en">…</html>
           - unexpected value "http://localhost:4253/login?next=%2Fcustomers"
      14 | test('the customers page opens', async ({ page }) => {
      15 |   await page.goto('/customers');
    > 16 |   await expect(page).toHaveURL(/\/customers$/);
         |                      ^
      17 |   await expect(
      18 |     page.getByRole('heading', { name: 'Customers' }),
      19 |   ).toBeVisible();
        at 17-isolation-parallelism-and-locks/debug/broken.spec.ts:16:22
  1 failed
    17-isolation-parallelism-and-locks/debug/broken.spec.ts:14:1 › the customers page opens 
  1 passed (6.5s)
```

`fixed.spec.ts` with `--repeat-each=3`:

```text
Running 6 tests using 6 workers
  ✓  3 17-isolation-parallelism-and-locks/debug/fixed.spec.ts:18:1 › the customers page opens (444ms)
  6 passed (1.7s)
```
