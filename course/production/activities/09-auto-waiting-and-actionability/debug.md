# Debugging session 9: Three seconds was enough yesterday

## The situation

The test opens the Orderly dashboard and checks that the "Sales by category" report table is shown. The report
takes about 3 seconds, so the author slept for 3 seconds and then looked once. It passed on a quiet laptop; with
the app slower (here: Orderly's delay switch, which adds one second to every API call of the app, like a busy CI
machine), it fails every time.

## Your task

Make the test pass on the slow app without guessing a time, and keep it passing when the app is fast. Run it from
the repository root:

```sh
cd ~/Documents/playwright-course
ORDERLY_PORT=4252 npx playwright test -c course/production/activities 09-auto-waiting-and-actionability/debug/broken.spec.ts
```

Use any free port for `ORDERLY_PORT`. Do not look at `fixed.spec.ts` until you have your own fix.

## Broken test

```ts
import { test, expect } from '@playwright/test';

test('the slow dashboard shows the sales report', async ({ page }) => {
  await page.request.post('/api/auth/login', {
    data: { email: 'admin@orderly.test', password: 'orderly123' },
  });
  // Orderly's delay switch: every API call of the app is 1 s slower,
  // like the CI machine on a busy day.
  await page.addInitScript(() => {
    window.localStorage.setItem('orderly.delay', '1000');
  });
  await page.goto('/dashboard');

  // "The report takes about 3 seconds, so wait 3 seconds."
  await page.waitForTimeout(3000);
  const table = page.getByRole('table', { name: 'Sales by category' });
  expect(await table.isVisible()).toBe(true);
});
```

## Hints

1. Read the error: is there a `Timeout:` line or a call log? What does that tell you about how many times the
   table was checked?
2. The delay switch is part of the scenario, not the bug. Leave it in: your fix must survive a slower app.
3. Which kind of assertion keeps asking until the answer is right (Lecture 9.5, and 10.1 if you have seen it)?

## Questions

1. Why does this test pass without the delay switch and fail with it?
2. What two things are wrong with simply changing the sleep to 10 seconds?
3. Where in the test does Playwright already wait without being told, and where does it not?

## Solution

Delete the sleep and the one-shot check, and use a web-first assertion with a timeout that fits the known slow wait:

```ts
  // No sleep: the assertion checks again and again until the
  // table is there, for up to 10 seconds.
  const table = page.getByRole('table', { name: 'Sales by category' });
  await expect(table).toBeVisible({ timeout: 10_000 });
```

Why: `waitForTimeout` guesses. The Page API page says "Never wait for timeout in production. Tests that wait for
time are inherently flaky." and that it "should only be used for debugging" (Lecture 9.5). `isVisible()` reads the
state once, at that instant. `expect(locator).toBeVisible()` checks again and again until the table appears or the
timeout ends, so it passes as soon as the report is there, fast app or slow (Lecture 9.5).

## Answers to the questions

1. The report table needs about 3 seconds; the delay switch makes every API call one second longer, so the table is
   not there yet when the 3 second sleep ends. The single `isVisible()` read then returns `false` (Lecture 9.5).
2. A 10 second sleep always costs 10 seconds, even when the report is there after 3, and it is still a guess that a
   slower day can beat. A web-first assertion with a 10 second timeout costs only as long as the report takes
   (Lecture 9.5).
3. `page.goto()` waits for the `load` event, and every action waits for its actionability checks (Lectures 9.1 and
   9.3). Nothing waits for data that arrives after load; that is the job of a web-first assertion (Lecture 9.5).

## Verified runs

Run on 2026-12-13 with Playwright 1.66.0, `ORDERLY_PORT=4252`, each file with `--repeat-each=3`.

Broken (`3 failed`, each in about 3.2 s), tail of the first failure:

```text
    Error: expect(received).toBe(expected) // Object.is equality

    Expected: true
    Received: false

      15 |   await page.waitForTimeout(3000);
      16 |   const table = page.getByRole('table', { name: 'Sales by category' });
    > 17 |   expect(await table.isVisible()).toBe(true);
         |                                   ^
```

Fixed:

```text
  3 passed (6.7s)
```
