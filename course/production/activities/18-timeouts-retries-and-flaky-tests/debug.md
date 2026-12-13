# Debugging session 18: The order that was not saved yet

## The situation

The test places an order in the UI and then asks the API how many orders exist. It passed on a fast laptop and failed now and then on CI. With Orderly's delay switch on (every UI API call 2 s late) it fails every time: the API still reports 40 orders.

## Your task

Find out why the test fails, fix `debug/broken.spec.ts` with the smallest change, and explain the cause in one or two
sentences. Run it from the repository root (the shared config starts Orderly for you):

```sh
cd ~/Documents/playwright-course
ORDERLY_PORT=4100 npx playwright test -c course/production/activities 18-timeouts-retries-and-flaky-tests/debug/broken.spec.ts
```

Do not look at `fixed.spec.ts` until you have your own fix.

## Broken test

```ts
import { test, expect } from '@playwright/test';

// Widens the race: Orderly's delay switch makes every API call
// of the page 2 s late (the test's own API calls are not).
test.use({ storageState: { cookies: [], origins: [{
  origin: `http://localhost:${process.env.ORDERLY_PORT ?? 4100}`,
  localStorage: [{ name: 'orderly.delay', value: '2000' }],
}] } });

test('the new order is saved', async ({ page, request }) => {
  const { users } = await (await request.post('/api/test/workspaces')).json();
  await page.request.post('/api/auth/login', {
    data: { email: users.admin.email, password: users.admin.password },
  });
  await page.goto('/orders/new');
  await page.getByRole('combobox', { name: 'Customer' }).fill('Avery Abbot');
  await page.getByRole('option', { name: 'Avery Abbot' }).click();
  await page.getByRole('combobox', { name: 'Product' })
    .selectOption({ label: 'Notebook A5 ($4.50)' });
  await page.getByRole('button', { name: 'Place order' }).click();
  await page.getByRole('dialog', { name: 'Place order?' })
    .getByRole('button', { name: 'Place order' }).click();

  const response = await page.request.get('/api/orders');
  expect((await response.json()).total).toBe(41);
});
```

## Hints

1. Which call is slowed by `orderly.delay`: the UI's own calls or `page.request`?
2. When does `click()` on "Place order" return: when the click is done, or when the order is saved?
3. What does the user wait for after placing an order? Lecture 18.7 waits for the same thing.

## Questions

1. Why did this test pass on a laptop and fail on CI before the delay switch was added?
2. Would `retries: 2` or a bigger expect timeout fix it? Why or why not?
3. How do you prove the fix works, according to the method in Lecture 18.7?

## Solution

```ts
    .click();

  // Wait for what the user waits for, then ask the API.
  await expect(
    page.getByRole('heading', { name: 'Order ORD-1041' }),
  ).toBeVisible();
  const response = await page.request.get('/api/orders');
```

The click returns when the click is done, not when the order is saved. The test asked the API before the UI's `POST /api/orders` had finished, so it raced the save. The delay switch widens the race so it fails every time instead of sometimes (Lecture 18.7). The fix waits with a web-first assertion for the user-visible confirmation, the heading "Order ORD-1041", and only then reads the API.

## Answers to the questions

1. On a fast laptop the save usually finished before the API read; on a slower CI machine it sometimes did not. That is a race, and the delay switch makes it visible every time (Lecture 18.7).
2. No. Retries would hide the race and report the test as flaky with exit code 0 (Lecture 18.4), and an expect timeout does not apply to the plain `toBe` on the API count. The fix is to wait for the real event (Lecture 18.7).
3. Run the fixed test many times with `--repeat-each`, with and without the delay switch, and see it pass every time; the lecture's fixed test passed in both projects (Lectures 18.6, 18.7).

## Verified runs

2026-12-13, Playwright 1.66.0, Chromium, `ORDERLY_PORT=4253` (paths shortened). `broken.spec.ts`:

```text
Running 1 test using 1 worker
  ✘  1 18-timeouts-retries-and-flaky-tests/debug/broken.spec.ts:10:1 › the new order is saved (5.0s)
  1) 18-timeouts-retries-and-flaky-tests/debug/broken.spec.ts:10:1 › the new order is saved 
    Error: expect(received).toBe(expected) // Object.is equality
    Expected: 41
    Received: 40
      23 |
      24 |   const response = await page.request.get('/api/orders');
    > 25 |   expect((await response.json()).total).toBe(41);
         |                                         ^
      26 | });
      27 |
        at 18-timeouts-retries-and-flaky-tests/debug/broken.spec.ts:25:41
  1 failed
    18-timeouts-retries-and-flaky-tests/debug/broken.spec.ts:10:1 › the new order is saved 
```

`fixed.spec.ts` with `--repeat-each=3`:

```text
Running 3 tests using 3 workers
  ✓  2 18-timeouts-retries-and-flaky-tests/debug/fixed.spec.ts:10:1 › the new order is saved (9.3s)
  3 passed (10.6s)
```
