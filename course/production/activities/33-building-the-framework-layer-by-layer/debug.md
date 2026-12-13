# Debugging session 33: the page object that crashes before it starts

## The situation

A teammate added a `CustomersPage` page object for Orderly's `/customers` page and wrote its locators as class
fields, because it is shorter. The test that uses it fails in about a tenth of a second with a `TypeError`, before
it even opens the page. On an older Playwright version the same code worked.

## Your task

Run the broken test, read the error and the line it points to, and explain why `this.page` is `undefined` there.
Fix the page object in `debug/broken-pages.ts` without changing the test's steps. Do not look at `fixed.spec.ts` or
`fixed-pages.ts`.

```sh
cd ~/Documents/playwright-course
ORDERLY_PORT=<your port> npx playwright test -c course/production/activities 33-building-the-framework-layer-by-layer/debug/broken.spec.ts
```

The page object (`debug/broken-pages.ts`):

```ts
import type { Locator, Page } from '@playwright/test';

// Page object for Orderly's /customers page.
export class CustomersPage {
  readonly heading: Locator = this.page.getByRole('heading', {
    name: 'Customers',
    level: 1,
  });
  readonly search: Locator = this.page.getByLabel('Search customers');

  constructor(private readonly page: Page) {}

  async goto(): Promise<void> {
    await this.page.goto('/customers');
  }
}
```

## Broken test

```ts
import { test, expect } from '@playwright/test';
import { CustomersPage } from './broken-pages';

test('search finds the customers of one company', async ({ page }) => {
  const made = await page.request.post('/api/test/workspaces');
  const { users } = await made.json();
  await page.request.post('/api/auth/login', {
    data: { email: users.admin.email, password: users.admin.password },
  });

  const customers = new CustomersPage(page);
  await customers.goto();
  await expect(customers.heading).toBeVisible();
  await customers.search.fill('Driftwood');
  await expect(page.getByText('Showing 1 to 4 of 4 customers')).toBeVisible();
});
```

## Hints

1. The error points at line 5 of the page object, not at the test. Which object is `undefined` there?
2. `private readonly page: Page` in the constructor's parameter list is a parameter property. When is
   `this.page` set compared with the class's field initializers?
3. Lecture 33.6 names the Playwright version that changed this and the two ways to fix it. Which one does the
   course choose?

## Questions

1. Why did this code work before Playwright 1.65 and fail now?
2. What are the two fixes the release notes give, and why does the course pick one of them?
3. Would `npx playwright test --list` have shown this error? Explain.

## Solution

Declare the fields and assign every locator inside the constructor:

```ts
export class CustomersPage {
  readonly heading: Locator;
  readonly search: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', {
      name: 'Customers',
      level: 1,
    });
    this.search = page.getByLabel('Search customers');
  }
  // goto() unchanged
}
```

Since 1.65 Playwright follows `useDefineForClassFields`, which is on for the repository's `ES2022` target. Field
initializers then run before the constructor's parameter property `page` is assigned, so `this.page` is still
`undefined` and `this.page.getByRole(...)` throws "Cannot read properties of undefined (reading 'getByRole')".
Lecture 33.6 shows exactly this error and assigns every locator in the constructor, which is also what the POM docs
page does.

## Answers to the questions

1. Playwright 1.65 began to follow `useDefineForClassFields`. With it on (the `ES2022` target), a field initializer
   that reads a constructor parameter property runs before that property is set (Lecture 33.6).
2. Initialize in the constructor, or set `useDefineForClassFields: false`. The course assigns locators in the
   constructor, as the POM docs page does, so the code does not depend on a compiler flag (Lecture 33.6).
3. No. `--list` only collects the tests; the error happens when the test body calls `new CustomersPage(page)`,
   which only a real run does (Lectures 30.2 and 33.6). Checked on 2026-12-13: `--list` on the broken file printed
   `Total: 1 test in 1 file` and no error.

## Verified runs

2026-12-13, Playwright 1.66.0, chromium, Orderly started by the shared config on port 4255 (in-memory database,
seed day 2026-01-15). The runs used `--output` with a private folder because other sessions share the activities
`test-results` folder.

Broken (`broken.spec.ts`), tail of the output:

```text
  ✘  1 …/broken.spec.ts:4:1 › search finds the customers of one company (118ms)

    TypeError: Cannot read properties of undefined (reading 'getByRole')

      4 | export class CustomersPage {
    > 5 |   readonly heading: Locator = this.page.getByRole('heading', {
        |                                         ^

  1 failed
```

The type-check of section 35 also names it. The same session ran
`npx tsc --noEmit --ignoreConfig --strict --target ES2022 --module preserve --moduleResolution bundler --skipLibCheck --types node`
on `debug/broken-pages.ts`:

```text
33-building-the-framework-layer-by-layer/debug/broken-pages.ts(5,36): error TS2729: Property 'page' is used before its initialization.
33-building-the-framework-layer-by-layer/debug/broken-pages.ts(9,35): error TS2729: Property 'page' is used before its initialization.
```

Fixed (`fixed.spec.ts --repeat-each=3`):

```text
  3 passed (2.3s)
```
