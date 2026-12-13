# Debugging session 38: The due date that moved a day

## The situation

The test checks that order ORD-1040 shows its due date, 15 January 2026 (the shared config seeds Orderly with `ORDERLY_SEED_DATE=2026-01-15`). It passes for a colleague whose machine is set to India time, and it fails on a machine set to New York time, the same code against the same data. The red run's error asks for a date one day early.

## Your task

Run the test with both time zones by setting the `TZ` environment variable in the command, compare the two results, find the cause and fix `broken.spec.ts` so it passes in any time zone. Do not look at `fixed.spec.ts`.

```sh
cd ~/Documents/playwright-course
TZ=Asia/Kolkata ORDERLY_PORT=4256 npx playwright test -c course/production/activities 38-red-builds-finding-and-fixing-failures/debug/broken.spec.ts
TZ=America/New_York ORDERLY_PORT=4256 npx playwright test -c course/production/activities 38-red-builds-finding-and-fixing-failures/debug/broken.spec.ts
```

## Broken test

```ts
import { test, expect } from '@playwright/test';

// Orderly is seeded on 2026-01-15 (ORDERLY_SEED_DATE), and ORD-1040
// is due on the seed day. The cell's title holds the full date.
test('ORD-1040 shows its due date', async ({ page }) => {
  await page.request.post('/api/auth/login', {
    data: { email: 'admin@orderly.test', password: 'orderly123' },
  });
  await page.goto('/orders');
  const due = new Date('2026-01-15').toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const row = page.getByRole('row', { name: /ORD-1040/ });
  await expect(row.getByTitle(due)).toBeVisible();
});
```

## Hints

1. Look at the `Locator` line of the error. Which title did the test look for, and which date does the row really show?
2. Where is `due` computed: in the browser, or in the Node process that runs the test? Which setting controls that process's time zone?
3. In which time zone does Orderly format its dates? (Lecture 38.6 says it in one sentence.)

## Questions

1. Which bucket of the triage method does this failure belong to, and why?
2. Why would adding `timezoneId: 'UTC'` to `use` not fix it?
3. Why does `new Date('2026-01-15')` turn into "Jan 14, 2026" in New York but stay "Jan 15, 2026" in India?

## Solution

```ts
  const due = new Date('2026-01-15').toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC', // Orderly shows every date in UTC
  });
```

Orderly formats every date in UTC with the `en-US` locale, so the same data renders the same text on every machine (Lecture 38.6). The test formatted its expected date with `toLocaleDateString()` and no time zone, so it used the time zone of the machine running the test. The test process follows the `TZ` environment variable; `timezoneId` in `use` changes the browser only (Lecture 38.6). East of UTC the date stays the 15th and the test passes; west of UTC it becomes the 14th and the locator `getByTitle('Jan 14, 2026')` finds nothing. Formatting the expected date in UTC, like the app does, makes the test pass everywhere. This is the "passes locally, fails in CI" kind of failure from lecture 38.6: the machine is different, the code is the same.

## Answers to the questions

1. A test bug. Orderly showed the right date ("Jan 15, 2026"); the test computed the wrong expectation. It is not flaky: with the same `TZ` it fails every time (Lecture 38.1, Lecture 38.6).
2. `timezoneId` emulates the time zone inside the browser. The expected date is computed in the Node test process, which follows `TZ`, and Orderly formats in UTC anyway, so the browser's time zone does not move the label (Lecture 38.6).
3. `new Date('2026-01-15')` is midnight UTC on the 15th. In New York that moment is still the evening of the 14th; in India it is already the morning of the 15th. `toLocaleDateString()` without `timeZone` prints the local day.

## Verified runs

2026-12-13, macOS, Playwright 1.66.0, Orderly started by the shared config on port 4256. (During verification `--output` pointed to a private folder, because several sessions shared the activities `test-results` folder.)

Broken, `TZ=Asia/Kolkata`: `1 passed (1.3s)`.

Broken, `TZ=America/New_York` (exit 1):

```text
Running 1 test using 1 worker

  ✘  1 course/production/activities/38-red-builds-finding-and-fixing-failures/debug/broken.spec.ts:5:1 › ORD-1040 shows its due date (5.2s)

    Error: expect(locator).toBeVisible() failed

    Locator: getByRole('row', { name: /ORD-1040/ }).getByTitle('Jan 14, 2026')
    Expected: visible
    Timeout: 5000ms
    Error: element(s) not found

  1 failed
```

Fixed, `TZ=America/New_York` and again with `TZ=Asia/Kolkata`, each with `--repeat-each=3` (exit 0):

```text
Running 3 tests using 3 workers
  3 passed (1.4s)
```
