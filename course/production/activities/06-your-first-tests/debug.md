# Debugging session 6: The test that left the group

## The situation

Two customers tests share their sign-in steps through a `test.beforeEach` inside `test.describe('Customers', ...)`, as in lecture 6.7. During a merge the second test ended up below the closing `});` of the describe block. "shows a seeded customer" still passes; "search narrows the table" now runs for 30 seconds and fails waiting for the search box.

## Your task

Find out why the test fails and fix `debug/broken.spec.ts` so it passes for the right reason. Run only the failing test with `-g "search narrows"` (lecture 6.4) and open the HTML report or the error context.
Run it from the repository root (the shared config starts Orderly with an in-memory database and stops it after the
run; use any port where nothing is running, because a server already on that port is reused):

```sh
cd ~/Documents/playwright-course
ORDERLY_PORT=4251 npx playwright test -c course/production/activities 06-your-first-tests/debug/broken.spec.ts
```

Do not look at `debug/fixed.spec.ts` until you have your own fix.

## Broken test

```ts
import { test, expect } from '@playwright/test';

test.describe('Customers', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel('Email').fill('admin@orderly.test');
    await page.getByLabel('Password').fill('orderly123');
    await page.getByRole('button', { name: 'Sign in' }).click();
    await page.getByRole('link', { name: 'Customers' }).click();
  });

  test('shows a seeded customer', async ({ page }) => {
    const table = page.getByRole('table', { name: 'Customers' });
    await expect(
      table.getByRole('link', { name: 'Avery Abbot' }),
    ).toBeVisible();
  });
});

test('search narrows the table', async ({ page }) => {
  await page.getByLabel('Search customers').fill('Abbot');

  const table = page.getByRole('table', { name: 'Customers' });
  await expect(
    table.getByRole('link', { name: 'Imani Abbot' }),
  ).toBeVisible();
});
```

## Hints

1. The error says `locator.fill` was still waiting for `getByLabel('Search customers')`. Which page was the browser on?
2. Look at the test names in the output: one is `Customers › shows a seeded customer`, the other has no `Customers ›`. What does that tell you?
3. Which tests does a `beforeEach` inside a `test.describe` run before?

## Questions

1. Why did the second test never see the customers page?
2. Why did it fail after 30 seconds and not after 5?
3. Could you fix it by adding the sign-in lines to the second test? Why is moving it back into the group better?

## Solution

```ts
test.describe('Customers', () => {
  test.beforeEach(async ({ page }) => { /* sign in, open Customers */ });

  test('shows a seeded customer', async ({ page }) => { /* ... */ });

  test('search narrows the table', async ({ page }) => {
    await page.getByLabel('Search customers').fill('Abbot');
    // ...
  });
});
```

The `beforeEach` belongs to the `Customers` group, so it runs before every test inside that group and no other. The second test sat outside the group: it got a fresh page that was never signed in and never navigated, so the search box never appeared. Moving the test back inside the describe block brings back the hook and the group title `Customers › search narrows the table` (Lecture 6.7). Each test gets its own fresh page and browser context, so nothing from the first test carries over (Lectures 2.6, 6.1).

## Answers to the questions

1. It was outside `test.describe('Customers', ...)`, so the group's `beforeEach` did not run for it. Its page was a fresh, empty page that never signed in or opened `/customers` (Lectures 6.7, 2.6).
2. It failed in an action (`fill`), which waits for the element. No assertion with its 5 second timeout was reached, so the 30 second test timeout ended the test (Lecture 6.5 explains the two timeouts).
3. It would pass, but the five sign-in lines would be repeated again, which is what the lecture removed. Inside the group the hook does it once for every test and the report shows the group title (Lecture 6.7).

## Verified runs

Run on 2026-12-13 (macOS, Playwright 1.66.0, chromium, `ORDERLY_PORT=4251`, paths shortened). The fixed file has two tests, so `--repeat-each=3` runs six.

`broken.spec.ts`, tail of the error:

```text
  ✓  1 …/06-your-first-tests/debug/broken.spec.ts:12:3 › Customers › shows a seeded customer (310ms)
  ✘  2 …/06-your-first-tests/debug/broken.spec.ts:20:1 › search narrows the table (30.0s)

  1) …/06-your-first-tests/debug/broken.spec.ts:20:1 › search narrows the table

    Test timeout of 30000ms exceeded.

    Error: locator.fill: Test timeout of 30000ms exceeded.
    Call log:
      - waiting for getByLabel('Search customers')

    > 21 |   await page.getByLabel('Search customers').fill('Abbot');

  1 failed
  1 passed (31.2s)
```

`fixed.spec.ts` with `--repeat-each=3`:

```text
  6 passed (2.0s)
```
