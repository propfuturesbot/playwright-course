# Debugging session 14: Sign in once for the whole group

## The situation

Two customers-table tests share a `test.describe`. To save time, a teammate moved the sign-in and the `goto` from
`beforeEach` into `beforeAll`, "so it happens once". Now both tests fail in 0 ms, before any of their own lines run.

## Your task

Read the error, find out why the hook cannot do this, and fix the group so both tests pass on their own and
together. Run it from the repository root:

```sh
cd ~/Documents/playwright-course
ORDERLY_PORT=4252 npx playwright test -c course/production/activities 14-organising-tests-hooks-annotations-tags-steps/debug/broken.spec.ts
```

Use any free port for `ORDERLY_PORT`. Do not look at `fixed.spec.ts` until you have your own fix.

## Broken test

```ts
import { test, expect } from '@playwright/test';

test.describe('customers table', () => {
  // "Sign in once for the whole group: it is faster."
  test.beforeAll(async ({ page }) => {
    await page.request.post('/api/auth/login', {
      data: { email: 'admin@orderly.test', password: 'orderly123' },
    });
    await page.goto('/customers');
  });

  test('shows the first page', async ({ page }) => {
    await expect(
      page.getByText('Showing 1 to 10 of 60 customers'),
    ).toBeVisible();
  });

  test('search narrows the list', async ({ page }) => {
    await page.getByLabel('Search customers').fill('Avery');
    const table = page.getByRole('table', { name: 'Customers' });
    await expect(table.getByRole('rowheader')).toHaveCount(6);
  });
});
```

## Hints

1. Both tests fail in 0 ms with the same message. Where does that message say the problem is?
2. How many `page` objects are there in this file: one for the group, or one per test?
3. Lecture 14.1 lists which fixtures a `beforeAll` hook gets, and what its own `beforeAll` uses instead of
   `request`.

## Questions

1. Why can a `beforeAll` hook not receive `page`?
2. Even if it could, why would one shared signed-in page be a poor fit for these two tests?
3. When is `beforeAll` the right hook, and what does Lecture 14.1 do in it?

## Solution

Do the per-test setup in `beforeEach`:

```ts
  // Every test gets its own page, so every test signs in.
  test.beforeEach(async ({ page }) => {
    await page.request.post('/api/auth/login', {
      data: { email: 'admin@orderly.test', password: 'orderly123' },
    });
    await page.goto('/customers');
  });
```

Why: a `beforeAll` hook gets "an object with worker fixtures" only, so `request` and `page` are not available there
(Lecture 14.1). `page` is created for each test, and the error says so: "context" and "page" fixtures are created on
a per-test basis. `beforeEach` runs before every test with that test's own `page`, which is where the lesson signs
in and opens `/customers` (Lecture 14.1).

## Answers to the questions

1. `page` (and its `context`) belong to one test; `beforeAll` runs once per worker, before any test has a page.
   It only gets worker fixtures (Lecture 14.1).
2. The second test types into the search box; a shared page would carry that state into whatever runs next. Also,
   tests in this repository's configs may run in parallel in several workers, and each worker runs `beforeAll` again
   anyway (Lecture 14.1).
3. For work that is truly per worker, such as setting the table once: Lecture 14.1 creates a fresh Orderly workspace
   in `beforeAll` with an API context from the worker-scoped `playwright` fixture
   (`playwright.request.newContext()`), and deletes it in `afterAll`.

## Verified runs

Run on 2026-12-13 with Playwright 1.66.0, `ORDERLY_PORT=4252`, each file with `--repeat-each=3`.

Broken (`6 failed`, each in 0 ms), tail of the first failure:

```text
  1) …/broken.spec.ts:12:3 › customers table › shows the first page

    Error: "context" and "page" fixtures are not supported in "beforeAll" since they are created on a per-test basis.
    If you would like to reuse a single page between tests, create context manually with browser.newContext(). See https://aka.ms/playwright/reuse-page for details.
    If you would like to configure your page before each test, do that in beforeEach hook instead.
```

Fixed:

```text
  6 passed (2.3s)
```
