# Debugging session 4: The page object that has no page

## The situation

A small page object for Orderly's sign-in page, written in the short form many tutorials show. The test should sign in and see the "Dashboard" heading. On Playwright 1.66 it fails in about 40 ms, before the browser even opens the login page, with a TypeError.

## Your task

Find out why the test fails and fix `debug/broken.spec.ts` so it passes for the right reason. If you want to see what the type checker says (not needed to solve it), run `npx tsc --ignoreConfig --noEmit --target ES2022 --module preserve --moduleResolution bundler --strict --skipLibCheck --types node course/production/activities/04-just-enough-typescript-for-tests-skippable/debug/broken.spec.ts` (the activities folder is not in the root tsconfig's `include`).
Run it from the repository root (the shared config starts Orderly with an in-memory database and stops it after the
run; use any port where nothing is running, because a server already on that port is reused):

```sh
cd ~/Documents/playwright-course
ORDERLY_PORT=4251 npx playwright test -c course/production/activities 04-just-enough-typescript-for-tests-skippable/debug/broken.spec.ts
```

Do not look at `debug/fixed.spec.ts` until you have your own fix.

## Broken test

```ts
import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';

// A small page object for the Orderly sign-in page.
class LoginPage {
  readonly email = this.page.getByLabel('Email');
  readonly password = this.page.getByLabel('Password');
  readonly signInButton = this.page.getByRole('button', {
    name: 'Sign in',
  });

  constructor(private readonly page: Page) {}

  async signIn(email: string, password: string) {
    await this.page.goto('/login');
    await this.email.fill(email);
    await this.password.fill(password);
    await this.signInButton.click();
  }
}

test('sign in through the page object', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.signIn('admin@orderly.test', 'orderly123');
  await expect(
    page.getByRole('heading', { name: 'Dashboard' }),
  ).toBeVisible();
});
```

## Hints

1. The error points at line 6, `this.page.getByLabel('Email')`, and says it cannot read `getByLabel` of `undefined`. Which value is `undefined`?
2. When does a class field initializer run, compared with the constructor's parameter property `private readonly page: Page`?
3. Lecture 4.6 changed one thing in Playwright 1.65. Which tsconfig option does Playwright now follow for class fields?

## Questions

1. Why is `this.page` undefined on line 6?
2. Name two ways to make the test pass. Which one does the lecture choose, and why not the other?
3. Would `tsc --noEmit` have caught this before the run? What does it say?

## Solution

```ts
class LoginPage {
  readonly page: Page;
  readonly email: Locator;
  readonly password: Locator;
  readonly signInButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.email = page.getByLabel('Email');
    this.password = page.getByLabel('Password');
    this.signInButton = page.getByRole('button', {
      name: 'Sign in',
    });
  }
  // signIn() unchanged
}
```

Since Playwright 1.65, TypeScript class fields follow `useDefineForClassFields`, which is on for ES2022+ targets; the repo's tsconfig has `"target": "ES2022"`. Field initializers then run before the constructor body, so `this.page` is not set yet when `email = this.page.getByLabel(...)` runs (Lecture 4.6). The fix the lecture chooses is to declare the fields and assign the locators in the constructor, after `page` exists, as the docs' page object example does. Remember to import the `Locator` type too.

## Answers to the questions

1. The parameter property `page` is assigned in the constructor body, and the field initializers run before that body. At line 6 `this.page` is still `undefined` (Lecture 4.6).
2. Assign the locators in the constructor (chosen), or set `"useDefineForClassFields": false` in a tsconfig. The lecture shows the option but does not choose it, because it brings back legacy class semantics for the whole project (Lecture 4.6).
3. Yes. The `tsc` command from "Your task" reports `error TS2729: Property 'page' is used before its initialization.` for each of the three fields, the same error lecture 4.6 recorded. Playwright itself does not type-check, so the test run only shows the TypeError (Lectures 4.6, 4.8).

## Verified runs

Run on 2026-12-13 (macOS, Playwright 1.66.0, chromium, `ORDERLY_PORT=4251`, paths shortened). The broken file failed 3 times out of 3 with `--repeat-each=3`, each in under 50 ms. The `tsc` command from "Your task" on broken.spec.ts (exit code 2):

```text
course/production/activities/04-just-enough-typescript-for-tests-skippable/debug/broken.spec.ts(6,25): error TS2729: Property 'page' is used before its initialization.
course/production/activities/04-just-enough-typescript-for-tests-skippable/debug/broken.spec.ts(7,28): error TS2729: Property 'page' is used before its initialization.
course/production/activities/04-just-enough-typescript-for-tests-skippable/debug/broken.spec.ts(8,32): error TS2729: Property 'page' is used before its initialization.
```

On fixed.spec.ts the same command prints nothing (exit code 0).

`broken.spec.ts`, tail of the error:

```text
  1) …/04-just-enough-typescript-for-tests-skippable/debug/broken.spec.ts:22:1 › sign in through the page object

    TypeError: Cannot read properties of undefined (reading 'getByLabel')

      4 | // A small page object for the Orderly sign-in page.
      5 | class LoginPage {
    > 6 |   readonly email = this.page.getByLabel('Email');
        |                              ^

        at LoginPage.constructor (…/debug/broken.spec.ts:6:30)

  1 failed
```

`fixed.spec.ts` with `--repeat-each=3`:

```text
  3 passed (1.5s)
```
