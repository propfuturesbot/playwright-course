# Debugging session 2: It looks like a button

## The situation

The test should open the "New customer" form from the customers page header and land on `/customers/new`. On screen the element is a blue box that looks exactly like a button, so the test asks for a button. It fails every time with "element(s) not found", although anyone can see "New customer" on the page.

## Your task

Find out why the test fails and fix `debug/broken.spec.ts` so it passes for the right reason. Use what lecture 2.2 showed: what does the accessibility tree say this element is?
Run it from the repository root (the shared config starts Orderly with an in-memory database and stops it after the
run; use any port where nothing is running, because a server already on that port is reused):

```sh
cd ~/Documents/playwright-course
ORDERLY_PORT=4251 npx playwright test -c course/production/activities 02-web-and-test-automation-from-zero/debug/broken.spec.ts
```

Do not look at `debug/fixed.spec.ts` until you have your own fix.

## Broken test

```ts
import { test, expect } from '@playwright/test';

// Open the "New customer" form from the customers page header.
test('open the new customer form', async ({ page }) => {
  await page.request.post('/api/auth/login', {
    data: { email: 'admin@orderly.test', password: 'orderly123' },
  });
  await page.goto('/customers');

  // It looks like a button on the page.
  const newCustomer = page.getByRole('button', {
    name: 'New customer',
  });
  await expect(newCustomer).toBeVisible();
  await newCustomer.click();

  await expect(page).toHaveURL('/customers/new');
});
```

## Hints

1. The locator asks for two things: a role and a name. The name is clearly right. What about the role?
2. Print the header the way assistive technology sees it: `console.log(await page.locator('.page-header').ariaSnapshot())`, or look at the page snapshot in the error context.
3. Where does clicking it take you? What kind of element takes you to another page?

## Questions

1. What role does "New customer" have in the accessibility tree, and why?
2. Someone suggests `page.locator('main .page-header .page-actions > :nth-child(2)')` instead. It works today. Why is it still a worse fix?
3. What does a role locator that finds nothing tell you about the page?

## Solution

```ts
  // It looks like a button, but its role is link.
  const newCustomer = page.getByRole('link', {
    name: 'New customer',
  });
```

`getByRole` asks the accessibility tree, not the CSS. Orderly's header has `heading "Customers"`, `button "Export CSV"` and `link "New customer"` with `/url: /customers/new` (Lecture 2.2). The styling makes the link look like a button, but its role is link, so the button locator has count 0. Asking for the role and name the tree shows finds it, clicks it and lands on `/customers/new`.

## Answers to the questions

1. `link`. It navigates to `/customers/new` (a React Router `Link`); styling does not change the role (Lecture 2.2).
2. It finds the element by its place in the layout. A redesign that moves the link breaks the path, not the role and name (Lecture 2.2).
3. That the role or the name you asked for is not what assistive technology sees. Either your locator is wrong, as here, or the page is less accessible than it looks (Lecture 2.2).

## Verified runs

Run on 2026-12-13 (macOS, Playwright 1.66.0, chromium, `ORDERLY_PORT=4251`, paths shortened). The broken file failed 3 times out of 3 with `--repeat-each=3`.

`broken.spec.ts`, tail of the error:

```text
    Error: expect(locator).toBeVisible() failed

    Locator: getByRole('button', { name: 'New customer' })
    Expected: visible
    Timeout: 5000ms
    Error: element(s) not found

    Call log:
      - Expect "toBeVisible" getByRole('button', { name: 'New customer' }) with timeout 5000ms
      - waiting for getByRole('button', { name: 'New customer' })

    > 14 |   await expect(newCustomer).toBeVisible();

  1 failed
```

`fixed.spec.ts` with `--repeat-each=3`:

```text
  3 passed (1.6s)
```
