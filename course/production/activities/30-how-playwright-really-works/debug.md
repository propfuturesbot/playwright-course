# Debugging session 30: two users, one browser context

## The situation

The test should show an admin and a viewer of the same Orderly workspace side by side: the admin's Account menu
says "Role: admin" and the viewer's says "Role: viewer". The author opened a second page for the viewer, signed
each page in through the API, and the run fails every time: the admin's page cannot find "Role: admin".

## Your task

Run the broken test, look at what the admin's Account menu really shows (error context or trace), and explain why.
Then change how the viewer's page is created so that each user keeps their own session. Do not change `signIn` or
`roleShown`. Do not look at `fixed.spec.ts`.

```sh
cd ~/Documents/playwright-course
ORDERLY_PORT=<your port> npx playwright test -c course/production/activities 30-how-playwright-really-works/debug/broken.spec.ts
```

## Broken test

```ts
import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';

async function signIn(page: Page, user: { email: string; password: string }) {
  await page.request.post('/api/auth/login', { data: user });
}

async function roleShown(page: Page, role: string) {
  await page.goto('/customers');
  await page.getByRole('button', { name: 'Account' }).click();
  await expect(page.getByText(`Role: ${role}`)).toBeVisible();
}

test('admin and viewer, side by side', async ({ page }) => {
  const made = await page.request.post('/api/test/workspaces');
  const { users } = await made.json();

  const adminPage = page;
  const viewerPage = await page.context().newPage();

  await signIn(adminPage, users.admin);
  await signIn(viewerPage, users.viewer);
  await roleShown(adminPage, 'admin');
  await roleShown(viewerPage, 'viewer');
});
```

## Hints

1. Read the page snapshot in the error context. Whose role does the admin's Account menu show?
2. `signIn` posts with `page.request`, which stores the session cookie in the page's browser context. How many
   browser contexts does this test have?
3. Lecture 30.5 opens two pages for two users. Which fixture does it start from, and which method does it call
   before `newPage()`?

## Questions

1. Name the four nested objects of lecture 30.5 and say which fixture gives you each one.
2. Why does signing in the viewer change what the admin's page shows?
3. Who closes a context you create yourself with `browser.newContext()`?

## Solution

Give the viewer a context of their own, made from the worker's shared `browser`:

```ts
test('admin and viewer, side by side', async ({ page, browser }) => {
  // ...
  const adminPage = page;
  const viewerContext = await browser.newContext();
  const viewerPage = await viewerContext.newPage();
  // ... sign in both, check both roles ...
  await viewerContext.close();
});
```

`page.context().newPage()` opens a second tab in the SAME browser context. A context is the unit of isolation and
holds the cookies, so both pages share one `orderly_session` cookie, and the viewer's sign-in replaced the admin's.
Lecture 30.5 takes the `browser` fixture (shared across the tests of a worker) and opens one context per user with
`browser.newContext()`: each context has its own session cookie, while both report the same `browser()`.

## Answers to the questions

1. Browser (the `browser` fixture, shared by the tests of a worker), browser context (a fresh one per test behind
   the `page` fixture, or your own from `browser.newContext()`), page (the `page` fixture, or
   `context.newPage()`), and frames inside a page (`page.frames()`, main frame first) (Lecture 30.5).
2. Both pages live in one context, which has one cookie jar. The second sign-in sets a new `orderly_session`
   cookie for the whole context (Lecture 30.5).
3. You do: the lecture's test calls `adminContext.close()` and `viewerContext.close()` at the end of
   the test (Lecture 30.5).

## Verified runs

2026-12-13, Playwright 1.66.0, chromium, Orderly started by the shared config on port 4255 (in-memory database,
seed day 2026-01-15). The runs used `--output` with a private folder because other sessions share the activities
`test-results` folder.

Broken (`broken.spec.ts`), tail of the output:

```text
    Error: expect(locator).toBeVisible() failed

    Locator: getByText('Role: admin')
    Expected: visible
    Timeout: 5000ms
    Error: element(s) not found

    > 11 |   await expect(page.getByText(`Role: ${role}`)).toBeVisible();

  1 failed
```

The error context of that run shows the admin's open Account menu as
`text: "Casey Viewer viewer.<id>@orderly.test Role: viewer"`.

Fixed (`fixed.spec.ts --repeat-each=3`):

```text
  3 passed (1.7s)
```
