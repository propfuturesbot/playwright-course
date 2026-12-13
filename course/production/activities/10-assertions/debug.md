# Debugging session 10: The row count that never matches

## The situation

The test searches the Orderly customers table for "Abbot" and checks the row-count line under the table. The
search works (5 customers match), and the line on the screen says so, yet the assertion fails every time after
5 seconds.

## Your task

Read the failure message, find out why a correct page fails the check, and fix the assertion so it still proves
the search narrowed the table. Run it from the repository root:

```sh
cd ~/Documents/playwright-course
ORDERLY_PORT=4252 npx playwright test -c course/production/activities 10-assertions/debug/broken.spec.ts
```

Use any free port for `ORDERLY_PORT`. Do not look at `fixed.spec.ts` until you have your own fix.

## Broken test

```ts
import { test, expect } from '@playwright/test';

test('search narrows the customers table', async ({ page }) => {
  await page.request.post('/api/auth/login', {
    data: { email: 'admin@orderly.test', password: 'orderly123' },
  });
  await page.goto('/customers');

  await page.getByLabel('Search customers').fill('Abbot');

  // The row-count line under the table.
  const summary = page.getByText('Showing');
  await expect(summary).toHaveText('5 customers');
});
```

## Hints

1. Compare the `Expected:` and `Received:` lines of the error. Is the received text wrong?
2. The call log shows the text the locator had on each try. What changed between the first tries and the last
   ones?
3. Lecture 10.2 runs two text matchers on the same line, one after the other. One wants the whole text.

## Questions

1. Why did the test take about 5 seconds to fail instead of failing at once?
2. What does the call log tell you about the moment the search took effect?
3. Give two different fixes and say which one is stricter.

## Solution

`toHaveText` with a string compares the whole text of the element. Either assert the whole line or use the matcher
for a part of it:

```ts
  // toHaveText with a string wants the whole text;
  // toContainText is the matcher for a part of it.
  await expect(summary).toContainText('of 5 customers');
```

The stricter alternative is `await expect(summary).toHaveText('Showing 1 to 5 of 5 customers');`.

Why: in Lecture 10.2 the edit `toHaveText('of 60')` failed with `Received: "Showing 1 to 10 of 60 customers"`,
while the next line, `toContainText('of 60')`, passed. Both are web-first assertions that retry until the expect
timeout (5 seconds by default) ends (Lectures 10.1 and 10.2). The part `'of 5 customers'` is chosen so that it cannot
match the unfiltered line, which ends in "of 60 customers".

## Answers to the questions

1. `toHaveText` is an auto-retrying assertion: it kept checking for the whole 5 second expect timeout, hoping the
   text would change (Lectures 10.1 and 10.2).
2. The first 5 tries read "Showing 1 to 10 of 60 customers" (the table before the search applied); the next 9 read
   "Showing 1 to 5 of 5 customers". The search worked; only the expected text was wrong. Retrying is also what
   makes the fixed test safe: it waits for the filtered line instead of reading the old one.
3. `toContainText('of 5 customers')` checks a part; `toHaveText('Showing 1 to 5 of 5 customers')` checks the
   whole line and is stricter (Lecture 10.2).

## Verified runs

Run on 2026-12-13 with Playwright 1.66.0, `ORDERLY_PORT=4252`, each file with `--repeat-each=3`.

Broken (`3 failed`, each in about 5.2 s), tail of the first failure:

```text
    Error: expect(locator).toHaveText(expected) failed

    Locator:  getByText('Showing')
    Expected: "5 customers"
    Received: "Showing 1 to 5 of 5 customers"
    Timeout:  5000ms

    Call log:
      - Expect "toHaveText" getByText('Showing') with timeout 5000ms
      - waiting for getByText('Showing')
        5 × locator resolved to <p class="row-count">Showing 1 to 10 of 60 customers</p>
          - unexpected value "Showing 1 to 10 of 60 customers"
        9 × locator resolved to <p class="row-count">Showing 1 to 5 of 5 customers</p>
          - unexpected value "Showing 1 to 5 of 5 customers"
```

Fixed:

```text
  3 passed (2.2s)
```
