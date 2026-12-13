# Debugging session 22: The clock that was set too late

## The situation

The test should prove that ORD-1040, due on 2026-01-15 (the seed day), reads "Due today" when the browser's today
is 2026-01-15. It fixes the page's clock with `page.clock.setFixedTime`, yet the label shows "Overdue by ... days"
on every run, and the number of days grows by one each day.

## Your task

Find out why the fake date has no effect, and fix the test with the smallest change. Run it against a local Orderly:

```sh
cd ~/Documents/playwright-course
ORDERLY_PORT=4254 npx playwright test -c course/production/activities 22-time-browser-apis-and-page-scripts/debug/broken.spec.ts
```

Do not look at `fixed.spec.ts` until you have your own fix.

## Broken test

```ts
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  // Sign in without the form: the cookie lands in the browser.
  const login = await page.request.post('/api/auth/login', {
    data: { email: 'admin@orderly.test', password: 'orderly123' },
  });
  expect(login.ok()).toBe(true);
});

// ORD-1040 is due on 2026-01-15, the seed day.
test('ORD-1040 is due today on 2026-01-15', async ({ page }) => {
  await page.goto('/orders');
  await page.clock.setFixedTime(new Date('2026-01-15T10:00:00Z'));

  const row = page.getByRole('row', { name: /ORD-1040/ });
  await expect(row.getByTitle('Jan 15, 2026')).toHaveText('Due today');
});
```

## Hints

1. Read the received value. Which "today" did the page use to compute "Overdue by ... days": the fake one or the
   real one?
2. When does Orderly's orders page read the clock: on every render, or once?
3. Compare the order of the two `await` lines with the lesson code of Lecture 22.1.

## Questions

1. Why does waiting longer (a bigger `toHaveText` timeout) not help?
2. The fake clock is set in the browser. Does it change the dates the server stores for the orders?
3. If the page re-read the clock every second, would the broken order still be a good idea? Why or why not?

## Solution

Set the clock before the page starts:

```ts
  await page.clock.setFixedTime(new Date('2026-01-15T10:00:00Z'));
  await page.goto('/orders');
```

Orderly reads the clock once, when the page mounts (`useNow()`), and counts calendar days from that moment. In the
broken test the page has already mounted with the real date when `setFixedTime` runs, so the label was computed
from the real today and never changes. The lesson calls `setFixedTime` before `page.goto` for exactly this reason
(Lecture 22.1). The same rule holds for `page.clock.install`: it comes first, before any other clock call and
before the page loads (Lecture 22.2).

## Answers to the questions

1. The label is not waiting for anything. It was computed once from the real date, so no amount of retrying turns
   it into "Due today" (Lecture 22.1).
2. No. The fake clock changes the browser only; the server's clock is untouched. ORD-1040's due date comes from the
   seed day, pinned to 2026-01-15 by `ORDERLY_SEED_DATE` in the activities config (Lecture 22.1).
3. It would be fragile even then: the first render and any data loaded at start-up would still use the real date,
   and the test would depend on the page's refresh timing. Setting the clock before `goto` removes the question.

## Verified runs

2026-12-13, Playwright 1.66.0, chromium, Orderly on port 4254 (in-memory database, seed date 2026-01-15).

Broken (the day count depends on the real date of the run):

```text
    Error: expect(locator).toHaveText(expected) failed
    ...
    Received: "Overdue by 332 days"
    Timeout:  5000ms
    ...
        14 × locator resolved to <span class="due" title="Jan 15, 2026">Overdue by 332 days</span>
           - unexpected value "Overdue by 332 days"

  1 failed
```

Fixed, `--repeat-each=3`:

```text
  3 passed (1.4s)
```
