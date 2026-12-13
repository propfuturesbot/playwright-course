# Debugging session 8: The forced click that never arrives

## The situation

The test signs in, opens the Playground waiting page and clicks "Send report", then expects the text "Report sent".
A "Loading..." overlay covers the button for the first 2 seconds after the page loads. A teammate saw this click
time out on CI once and added `force: true`. Since then the test fails every time, locally and in CI.

## Your task

Find out why the forced click does not send the report, fix the test with the smallest change, and explain what
the fix gives up and what it keeps. Run the broken test from the repository root:

```sh
cd ~/Documents/playwright-course
ORDERLY_PORT=4252 npx playwright test -c course/production/activities 08-actions/debug/broken.spec.ts
```

Use any free port you like for `ORDERLY_PORT`; the shared config starts Orderly on it and stops it afterwards.
Do not look at `fixed.spec.ts` until you have your own fix.

## Broken test

```ts
import { test, expect } from '@playwright/test';

test('send the report', async ({ page }) => {
  // Sign in through the API: the session cookie lands in the page.
  await page.request.post('/api/auth/login', {
    data: { email: 'admin@orderly.test', password: 'orderly123' },
  });
  await page.goto('/playground/waiting');

  // "The click timed out on CI, so I forced it."
  await page
    .getByRole('button', { name: 'Send report' })
    .click({ force: true });

  await expect(page.getByText('Report sent')).toBeVisible();
});
```

## Hints

1. The failure is on the assertion, not on the click. The click "succeeded". Ask yourself what it clicked.
2. Open the trace (`npx playwright show-trace` on the `trace.zip` the run prints) and look at the click step's
   Before snapshot. What is on top of the button at that moment?
3. Look up what `force` turns off in Lecture 8.9. Which actionability check would have made the click wait?

## Questions

1. What did the forced click actually hit, and why did Playwright not wait?
2. A colleague suggests `dispatchEvent('click')` instead, because it "passes in 150 ms". Why is that worse than a
   red test?
3. With the fix, the click takes about 2 seconds. Is that a problem to fix in the test?

## Solution

Remove `force: true`. A plain `click()` waits until the button would really receive the click.

```ts
  // A plain click waits until the overlay is gone and the
  // button itself would receive the click.
  await page.getByRole('button', { name: 'Send report' }).click();
```

Why: `force` "disables non-essential checks, e.g. the receives-events check" (Lecture 8.9). Without that check the
click is fired at once, at the button's position, while the overlay is still on top, so the overlay gets the click
and the button never does. The plain click runs the receives-events check, waits the 2 seconds until the overlay
is gone, and then clicks the button (Lecture 8.9; the same overlay shows the check in Lecture 9.1).

## Answers to the questions

1. The click landed on the "Loading..." overlay (test id `cover-overlay`) that covers the button for 2 seconds.
   Playwright did not wait because `force` turns off the receives-events check (Lecture 8.9).
2. `dispatchEvent('click')` sends the click event to the button "regardless of the visibility state of the
   element". In the lesson it passed in 158 ms while the overlay was still on top: green, but no user could have
   done it. A test that passes where a user would fail hides real bugs (Lecture 8.9).
3. No. The 2 seconds are the overlay's own time on the page. The plain click waits exactly as long as a user would
   have to (Lecture 8.9).

## Verified runs

Run on 2026-12-13 with Playwright 1.66.0, `ORDERLY_PORT=4252`, each file with `--repeat-each=3`.

Broken (`3 failed`, each in about 5.2 s), tail of the first failure:

```text
    Error: expect(locator).toBeVisible() failed

    Locator: getByText('Report sent')
    Expected: visible
    Timeout: 5000ms
    Error: element(s) not found

    Call log:
      - Expect "toBeVisible" getByText('Report sent') with timeout 5000ms
      - waiting for getByText('Report sent')
```

Fixed:

```text
  3 passed (3.9s)
```
