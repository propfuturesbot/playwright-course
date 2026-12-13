import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test.beforeEach(async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
});

// Counts how often a pattern fires while /customers loads.
async function hitsFor(page: Page, pattern: string | RegExp) {
  let hits = 0;
  await page.route(pattern, async (route) => {
    hits += 1;
    await route.continue();
  });
  await page.goto('/customers');
  // The rows are there: the data call has finished.
  await expect(
    page.getByText('Showing 1 to 10 of 60 customers'),
  ).toBeVisible();
  return hits;
}

test('the glob must match the whole URL', async ({ page }) => {
  // The real URL ends in ?page=1&pageSize=10&sort=name...
  expect(await hitsFor(page, '**/api/customers')).toBe(0);
});

test('a query string needs ? and ** after it', async ({
  page,
}) => {
  // ? is a literal question mark; ** matches the rest.
  expect(await hitsFor(page, '**/api/customers?**')).toBe(1);
});

test('* stops at a slash, ** does not', async ({ page }) => {
  expect(await hitsFor(page, '*/api/customers?**')).toBe(0);
});

test('a regular expression for anything harder', async ({
  page,
}) => {
  expect(await hitsFor(page, /\/api\/customers\?.*sort=/)).toBe(1);
});

test('a cookie header in continue() is ignored', async ({
  page,
}) => {
  // Try to sign out by overwriting the session cookie...
  await page.route('**/api/me', async (route) => {
    await route.continue({
      headers: {
        ...route.request().headers(),
        cookie: 'orderly_session=not-a-session',
      },
    });
  });

  await page.goto('/dashboard');

  // ...the cookie store wins: still signed in.
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(
    page.getByRole('heading', { name: 'Dashboard' }),
  ).toBeVisible();
});
