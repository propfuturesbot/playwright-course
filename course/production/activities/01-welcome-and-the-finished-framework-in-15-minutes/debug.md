# Debugging session 1: The search found one customer, the table says two

## The situation

The preview UI test from lecture 1.2 searches the Orderly customers table for "Avery Abbot", a search that matches exactly one customer. A teammate rewrote the last assertion to say "one customer, one row". Now the test fails on every run, locally and in CI, even though the search clearly works.

## Your task

Find out why the test fails and fix `debug/broken.spec.ts` so it passes for the right reason. Read the failure message from top to bottom before you change anything.
Run it from the repository root (the shared config starts Orderly with an in-memory database and stops it after the
run; use any port where nothing is running, because a server already on that port is reused):

```sh
cd ~/Documents/playwright-course
ORDERLY_PORT=4251 npx playwright test -c course/production/activities 01-welcome-and-the-finished-framework-in-15-minutes/debug/broken.spec.ts
```

Do not look at `debug/fixed.spec.ts` until you have your own fix.

## Broken test

```ts
import { test, expect } from '@playwright/test';

// The preview UI test from lecture 1.2, as a teammate rewrote it.
test('find a customer in the table', async ({ page }) => {
  // Sign in through the API: page.request shares its cookies.
  await page.request.post('/api/auth/login', {
    data: { email: 'admin@orderly.test', password: 'orderly123' },
  });
  await page.goto('/customers');

  await page
    .getByRole('searchbox', { name: 'Search customers' })
    .fill('Avery Abbot');

  const table = page.getByRole('table', { name: 'Customers' });
  await expect(
    table.getByRole('link', { name: 'Avery Abbot' }),
  ).toBeVisible();
  // Only one customer matches the search.
  await expect(table.getByRole('row')).toHaveCount(1);
});
```

## Hints

1. The failure is in an assertion, not in an action. Which line, and what does it expect and receive?
2. Read the call log: the count changes from 11 to 2 while the assertion retries. What are the 11 at first, and what is still there after the search?
3. Every row of the table counts for `getByRole('row')`, including one that holds no customer.

## Questions

1. What were the two rows the locator found after the search finished?
2. Why did the count start at 11 before it settled at 2?
3. Is the bug in Orderly or in the test? How do you know?

## Solution

```ts
  // A header row plus the one match.
  await expect(table.getByRole('row')).toHaveCount(2);
```

The search works. `getByRole('row')` counts every row of the "Customers" table, and the header row is a row too. One match means two rows: the header plus Avery Abbot. The original preview test says exactly that in its comment (Lecture 1.2). `toHaveCount` is a web-first assertion, so it retried while the table changed and failed only when its 5 second timeout ran out (Lecture 1.2 uses it; Lecture 6.5 shows how to read such a failure).

## Answers to the questions

1. The header row (column headers) and the row for Avery Abbot.
2. Before the search narrowed the table, the first page showed the header plus ten customers: 11 rows. The assertion kept retrying, saw 11, then 2, and never 1.
3. In the test. The link "Avery Abbot" was visible and the count settled at 2, which is exactly the header plus one match. The expected value was wrong.

## Verified runs

Run on 2026-12-13 (macOS, Playwright 1.66.0, chromium, `ORDERLY_PORT=4251`, paths shortened). The broken file also failed 3 times out of 3 with `--repeat-each=3` (`Received: 2` each time). The counts before `×` can differ from run to run.

`broken.spec.ts`, tail of the error:

```text
    Error: expect(locator).toHaveCount(expected) failed

    Locator:  getByRole('table', { name: 'Customers' }).getByRole('row')
    Expected: 1
    Received: 2
    Timeout:  5000ms

    Call log:
      - Expect "toHaveCount" getByRole('table', { name: 'Customers' }).getByRole('row') with timeout 5000ms
      - waiting for getByRole('table', { name: 'Customers' }).getByRole('row')
        5 × locator resolved to 11 elements
          - unexpected value "11"
        9 × locator resolved to 2 elements
          - unexpected value "2"

    > 20 |   await expect(table.getByRole('row')).toHaveCount(1);

  1 failed
```

`fixed.spec.ts` with `--repeat-each=3`:

```text
  3 passed (2.2s)
```
