# Debugging session 31: the due label that only passed on one day

## The situation

The test checks that order ORD-1033 shows "Due in 3 days" on the orders page. Orderly is seeded for the seed day
15 January 2026, and the test was written and passed on that day. Since then it fails every time, on every
machine, although no one changed the app or the test.

## Your task

Follow the method of lecture 31.1: reproduce, isolate, observe, fix, prove. Run the broken test, then find out from
the error context or the trace what the ORD-1033 row really says. Fix the test so that it passes on any date. Do not
change the expected label. Do not look at `fixed.spec.ts`.

```sh
cd ~/Documents/playwright-course
ORDERLY_PORT=<your port> npx playwright test -c course/production/activities 31-debugging-and-the-trace-viewer/debug/broken.spec.ts
```

The run keeps a trace of the failure (`trace: 'retain-on-failure'`). Open it with
`npx playwright show-trace <path to trace.zip>`, or read it from the terminal with `npx playwright trace open` and
`npx playwright trace snapshot <action> --phase after`.

## Broken test

```ts
import { test, expect } from '@playwright/test';

// Orderly is seeded with ORDERLY_SEED_DATE=2026-01-15, so every
// order's due date is a fixed offset from 15 January 2026.
test('ORD-1033 is due in 3 days', async ({ page }) => {
  const made = await page.request.post('/api/test/workspaces');
  const { users } = await made.json();
  await page.request.post('/api/auth/login', {
    data: { email: users.admin.email, password: users.admin.password },
  });

  await page.goto('/orders');

  const row = page.getByRole('row', { name: /ORD-1033/ });
  await expect(
    row.getByRole('cell', { name: 'Due in 3 days' }),
  ).toBeVisible();
});
```

## Hints

1. The locator found no matching cell. Look at the After snapshot of the failed action (or the error context): what
   does the ORD-1033 row's Due cell say?
2. The seed data is fixed. Which clock decides how many days are left: the server's seed day or the browser's
   "today"?
3. Lecture 31.7 makes this kind of test stable with one line before `page.goto()`. Which Playwright API fixes the
   browser's date?

## Questions

1. Which kind of failure from lab 3 is this: a network failure, a time-dependent test or a data collision? How does
   the trace tell them apart?
2. Why does the fix go before `page.goto('/orders')`?
3. How do you prove the fix, according to the last step of the method?

## Solution

Pin the browser's "today" to the seed day before the page loads:

```ts
  // The label counts from the browser's "today": pin it.
  await page.clock.setFixedTime(new Date('2026-01-15T10:00:00Z'));
  await page.goto('/orders');
```

The data is the same on every run, but the label is counted from the browser's current date. On the seed day
ORD-1033 is due in 3 days; on 13 December 2026 the same row read "Overdue by 329 days", so the locator found no
"Due in 3 days" cell. `page.clock.setFixedTime()` fixes `Date.now()` and `new Date()` in the page, which is the
recommended approach for date-dependent checks (Lecture 31.7). The same failure, read from the terminal, is the
worked example of lecture 31.8.

## Answers to the questions

1. A time-dependent test. The Network panel has no failed request (that would be a network failure) and there is
   no "Someone else changed this customer" alert (a data collision); the snapshot shows the row with a different
   label (Lecture 31.7).
2. The page computes the label when it renders the table. The clock has to be fixed before that code runs, so it is
   set before the navigation (Lectures 31.7, 31.8).
3. Run the fixed test several times, for example with `--repeat-each`, and see every run pass (Lecture 31.1).

## Verified runs

2026-12-13, Playwright 1.66.0, chromium, Orderly started by the shared config on port 4255 (in-memory database,
seed day 2026-01-15). The runs used `--output` with a private folder because other sessions share the activities
`test-results` folder.

Broken (`broken.spec.ts`), tail of the output:

```text
    Error: expect(locator).toBeVisible() failed

    Locator: getByRole('row', { name: /ORD-1033/ }).getByRole('cell', { name: 'Due in 3 days' })
    Expected: visible
    Timeout: 5000ms
    Error: element(s) not found

    > 17 |   ).toBeVisible();

  1 failed
```

The error context of that run shows the row as
`row "ORD-1033 Carmen Abbot Paid High Overdue by 329 days $1,674.00"` (the number grows every day).

Fixed (`fixed.spec.ts --repeat-each=3`):

```text
  3 passed (1.4s)
```
