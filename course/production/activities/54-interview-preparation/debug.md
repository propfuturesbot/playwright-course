# Debugging session 54: Fix this test in the interview

## The situation

A classic live-coding exercise. The interviewer shares a test that should open Avery Abbot's page from the
customers table and check its heading. It fails on every run. You have about ten minutes, and you are expected to
talk while you work: restate the task, read the error aloud, fix the smallest thing, run, improve.

## Your task

Make the test pass for the right reasons. There is more than one problem: the first error you see is not the only
thing wrong. Run it:

```sh
cd ~/Documents/playwright-course
ORDERLY_PORT=<your port> npx playwright test -c course/production/activities 54-interview-preparation/debug/broken.spec.ts
```

Do not look at `fixed.spec.ts` until you have your own fix. Say each change and its reason out loud, as you would
to the interviewer.

## Broken test

```ts
import { test, expect } from '@playwright/test';

// Interview task: "This test should open Avery Abbot from the
// customers table. It fails. Fix it, and talk while you do."
test('open a customer from the table', async ({ page }) => {
  await page.request.post('/api/auth/login', {
    data: { email: 'admin@orderly.test', password: 'orderly123' },
  });
  await page.goto('/customers');
  await page.waitForTimeout(2000);

  const table = page.getByRole('table', { name: 'Customers' });
  const avery = table.getByRole('row').getByRole('link');
  await avery.click();

  expect(
    await page.getByRole('heading', { level: 1 }).textContent(),
  ).toBe('Avery Abbot');
});
```

## Hints

1. Read the first line of the error: how many elements did the locator resolve to? Which one do you mean?
2. Before you add `.first()`, look at the list: which link comes first today, and would it still be first if the
   sort order or the data changed?
3. After the click is fixed, run again. Does the last assertion wait for the new page, or read the heading once?
   And what is the `waitForTimeout` doing for you?

## Questions

1. Why is `.first()` the wrong fix here, even though it would click Avery Abbot today?
2. What does the final assertion do wrong, and what is the web-first version?
3. What would you say to the interviewer about the `waitForTimeout(2000)` line?

## Solution

Three changes: pick the one row by its text, drop the fixed wait, and use an assertion that retries.

```ts
  await page.goto('/customers');

  const table = page.getByRole('table', { name: 'Customers' });
  const avery = table
    .getByRole('row')
    .filter({ hasText: 'Avery Abbot' })
    .getByRole('link', { name: 'Avery Abbot' });
  await avery.click();

  await expect(
    page.getByRole('heading', { name: 'Avery Abbot', level: 1 }),
  ).toBeVisible();
```

The locator matched all ten links on the page, so the click failed with a strict mode violation. The answer the
course gives is to narrow to the row you mean with `filter({ hasText })`, not `.first()` (Lecture 54.2). With only
that fixed, the test still fails every time: `expect(await ...textContent()).toBe(...)` reads the heading once,
right after the click, while the old page's heading "Customers" is still there. A web-first assertion,
`await expect(locator).toBeVisible()`, retries until the new heading appears or 5 s pass (Lectures 54.1, 54.2).
The `waitForTimeout(2000)` adds two seconds to every run and fixes nothing: the click already waits for the link
to be actionable (Lecture 54.2; live task 2 in Lecture 54.8 is the same kind of fix).

## Answers to the questions

1. `.first()` silences strict mode and clicks whatever is first. Avery Abbot is first only because of the default
   name sort and the seed data; sort the table or add a customer called "Aaron" and the test opens the wrong customer. `filter({ hasText: 'Avery Abbot' })` says which row you mean (Lecture 54.2).
2. It is a non-retrying check: `textContent()` runs once and `toBe` compares a plain string. Right after the click,
   the heading is still "Customers". `await expect(page.getByRole('heading', { name: 'Avery Abbot', level: 1 }))
   .toBeVisible()` retries until it matches (Lectures 54.1, 54.2).
3. It is a fixed wait that makes the suite slower and hides timing problems instead of waiting for a condition.
   Actions wait for actionability and web-first assertions retry, so the line can go (Lectures 54.2, 54.8).

## Verified runs

Run on 2026-12-13, Playwright 1.66.0, chromium, local Orderly (in-memory database, seed 2026-01-15) on port 4258.

`broken.spec.ts`, the error (the list of ten links is cut after three):

```text
    Error: locator.click: Error: strict mode violation: getByRole('table', { name: 'Customers' }).getByRole('row').getByRole('link') resolved to 10 elements:
        1) <a data-discover="true" href="/customers/cus_001">Avery Abbot</a> aka getByRole('link', { name: 'Avery Abbot' })
        2) <a data-discover="true" href="/customers/cus_051">Avery Calloway</a> aka getByRole('link', { name: 'Avery Calloway' })
        3) <a data-discover="true" href="/customers/cus_041">Avery Ellery</a> aka getByRole('link', { name: 'Avery Ellery' })
        ...

  1 failed
```

A copy with only the locator fixed (filter added, fixed wait removed, old assertion kept), `--repeat-each=5` on a
scratch config: all 5 failed with

```text
    Expected: "Avery Abbot"
    Received: "Customers"
```

`fixed.spec.ts` with `--repeat-each=3`:

```text
  3 passed (1.5s)
```
