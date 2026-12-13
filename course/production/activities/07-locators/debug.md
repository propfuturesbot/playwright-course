# Debugging session 7: first() made the error go away

## The situation

The test should open the actions menu of the customer Blake Birch and see its Delete item. The first version clicked `getByRole('button', { name: 'Actions for' })` and failed with "strict mode violation". A teammate added `.first()`. The strict error is gone, but the test now fails on the menu instead.

## Your task

Find out why the test fails and fix `debug/broken.spec.ts` so it passes for the right reason. Look at which menu is open in the page snapshot of the failure.
Run it from the repository root (the shared config starts Orderly with an in-memory database and stops it after the
run; use any port where nothing is running, because a server already on that port is reused):

```sh
cd ~/Documents/playwright-course
ORDERLY_PORT=4251 npx playwright test -c course/production/activities 07-locators/debug/broken.spec.ts
```

Do not look at `debug/fixed.spec.ts` until you have your own fix.

## Broken test

```ts
import { test, expect } from '@playwright/test';

test('open the actions menu of Blake Birch', async ({ page }) => {
  await page.request.post('/api/auth/login', {
    data: { email: 'admin@orderly.test', password: 'orderly123' },
  });
  await page.goto('/customers');

  // The click failed with "strict mode violation", so a
  // teammate added first() to make the error go away.
  await page
    .getByRole('button', { name: 'Actions for' })
    .first()
    .click();

  const menu = page.getByRole('menu', {
    name: 'Actions for Blake Birch',
  });
  await expect(
    menu.getByRole('menuitem', { name: 'Delete' }),
  ).toBeVisible();
});
```

## Hints

1. How many buttons does `getByRole('button', { name: 'Actions for' })` match on the customers page? (A plain string name matches part of the name.)
2. Which row's button does `.first()` pick? Look for `[expanded]` in the error context.
3. How do you say "the Actions button in the row of Blake Birch" with a filter and chaining?

## Questions

1. Which menu did the broken test open, and why?
2. Why is `.first()` the wrong fix for a strict mode violation?
3. When is a position like `nth(1)` the right thing to write?

## Solution

```ts
  // Say which row we mean, then find the button inside it.
  const row = page
    .getByRole('row')
    .filter({ hasText: 'Blake Birch' });
  await row.getByRole('button', { name: 'Actions for' }).click();
```

Every row of the customers table has a button named "Actions for <name>", so the unscoped locator matches all ten and a click throws a strict mode violation (Lecture 7.7). `.first()` silences that by clicking the first row, Avery Abbot, so the menu "Actions for Avery Abbot" opens and the test fails later on the menu it expected. The fix says which row is meant: `filter({ hasText: 'Blake Birch' })` on the rows, then the button inside that row (Lectures 7.5, 7.7).

## Answers to the questions

1. "Actions for Avery Abbot": `.first()` took the first of the ten matching buttons, the first row by name (Lecture 7.7).
2. It does not say which element you mean; it picks a position, so it hides the ambiguity and clicks whatever is first today. The locators guide does not recommend `first()`, `last()` or `nth()` for this (Lecture 7.7).
3. When the position is the requirement itself, for example "the second oldest customer" after sorting by Created: `names.nth(1)` (Lecture 7.8).

## Verified runs

Run on 2026-12-13 (macOS, Playwright 1.66.0, chromium, `ORDERLY_PORT=4251`, paths shortened). The broken file failed 3 times out of 3 with `--repeat-each=3`.

`broken.spec.ts`, tail of the error:

```text
    Error: expect(locator).toBeVisible() failed

    Locator: getByRole('menu', { name: 'Actions for Blake Birch' }).getByRole('menuitem', { name: 'Delete' })
    Expected: visible
    Timeout: 5000ms
    Error: element(s) not found

    > 21 |   ).toBeVisible();

  1 failed

From error-context.md (page snapshot):
          - button "Actions for Avery Abbot" [expanded]
          - menu "Actions for Avery Abbot":
            - menuitem "Edit"
            - menuitem "Delete"
```

`fixed.spec.ts` with `--repeat-each=3`:

```text
  3 passed (1.5s)
```
