# Debugging session 32: the page object that sleeps and judges

## The situation

Orderly's waiting page (`/playground/waiting`) has an exercise where "The courier has arrived" appears after a
random 1 to 4 seconds. A teammate wrote a `WaitingPage` page object with a `courierHasArrived()` method that
"gives the courier a moment" and returns true or false, and a test that checks the answer. The test fails on every
run.

## Your task

Run the broken test and explain why it fails. Then fix it the way the framework's layer rules say: change both the
page object (`debug/broken-pages.ts`) and the test. Do not slow the app down or change its delay. Do not look at
`fixed.spec.ts` or `fixed-pages.ts`.

```sh
cd ~/Documents/playwright-course
ORDERLY_PORT=<your port> npx playwright test -c course/production/activities 32-framework-design/debug/broken.spec.ts
```

The page object (`debug/broken-pages.ts`):

```ts
import type { Page } from '@playwright/test';

// Page object for Orderly's /playground/waiting page.
export class WaitingPage {
  constructor(private readonly page: Page) {}

  async goto(): Promise<void> {
    await this.page.goto('/playground/waiting');
  }

  // "Give the courier a moment, then tell the test if it came."
  async courierHasArrived(): Promise<boolean> {
    await this.page.waitForTimeout(500);
    return this.page
      .getByRole('region', { name: 'Appears after 1 to 4 seconds' })
      .getByText('The courier has arrived')
      .isVisible();
  }
}
```

## Broken test

```ts
import { test, expect } from '@playwright/test';
import { WaitingPage } from './broken-pages';

test('the courier arrives', async ({ page }) => {
  const made = await page.request.post('/api/test/workspaces');
  const { users } = await made.json();
  await page.request.post('/api/auth/login', {
    data: { email: users.admin.email, password: users.admin.password },
  });

  const waiting = new WaitingPage(page);
  await waiting.goto();
  expect(await waiting.courierHasArrived()).toBe(true);
});
```

## Hints

1. How long does the courier take at the earliest, and how long does `courierHasArrived()` wait? Would a longer
   sleep make the test reliable?
2. `isVisible()` answers once. Which kind of assertion keeps checking until the state is reached?
3. Lecture 32.2 gives each layer one rule. Which layer is allowed to assert, and what should the page object hand
   to it instead of a boolean?

## Questions

1. Which two of the five failure patterns from lecture 32.5 does `courierHasArrived()` contain?
2. Why would `waitForTimeout(4000)` still be a bad fix?
3. Where should the locator for "The courier has arrived" be assigned in the page object, and why?

## Solution

The page object exposes a locator and no longer waits or judges; the test makes the check with a web-first
assertion:

```ts
// fixed-pages.ts
export class WaitingPage {
  readonly courierArrived: Locator;

  constructor(private readonly page: Page) {
    this.courierArrived = page
      .getByRole('region', { name: 'Appears after 1 to 4 seconds' })
      .getByText('The courier has arrived');
  }
  // goto() unchanged
}

// fixed.spec.ts
  await expect(waiting.courierArrived).toBeVisible();
```

The broken method slept 500 ms and then read `isVisible()` once. The courier never comes in under one second, so
the answer was always `false`. A sleep only guesses a time, and a longer one is still a guess that makes every run
slower: in lecture 32.5 a 2 second sleep failed 2 runs out of 6 and every run took the full 2 seconds. A web-first
assertion waits for the state, not the clock (Lecture 32.5). Moving the check out of the page object also restores
the layer rule: the page object holds locators and single user actions, and only the test asserts (Lecture 32.2).

## Answers to the questions

1. A sleep (`waitForTimeout`) and a scattered assertion: the page object decides what "correct" means, which is the
   test's job (Lecture 32.5).
2. It would pass more often but make every run take four seconds, even when the courier comes after one, and a
   slow machine could still miss it. It is still a guess about time (Lecture 32.5).
3. In the constructor, as the lecture's page objects do (`NewOrderPage` in lecture 32.2), so all of a page's
   locators live in one place and a redesign is one edit there (Lectures 32.1, 32.2).

## Verified runs

2026-12-13, Playwright 1.66.0, chromium, Orderly started by the shared config on port 4255 (in-memory database,
seed day 2026-01-15). The runs used `--output` with a private folder because other sessions share the activities
`test-results` folder.

Broken (`broken.spec.ts`), tail of the output. It also failed 5 times out of 5 with `--repeat-each=5`:

```text
    Error: expect(received).toBe(expected) // Object.is equality

    Expected: true
    Received: false

    > 13 |   expect(await waiting.courierHasArrived()).toBe(true);

  1 failed
```

Fixed (`fixed.spec.ts --repeat-each=3`; a separate `--repeat-each=10` run gave `10 passed (5.8s)`):

```text
  3 passed (4.8s)
```
