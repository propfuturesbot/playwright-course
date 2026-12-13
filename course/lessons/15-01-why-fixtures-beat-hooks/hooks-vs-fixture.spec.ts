import { test as base, expect, type Page } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

const admin = {
  email: 'admin@orderly.test',
  password: 'orderly123',
};

// The old way: hooks run for every test in their scope.
base.describe('hooks: a set menu', () => {
  base.beforeEach(async ({ page }, testInfo) => {
    console.log(`beforeEach: customers for "${testInfo.title}"`);
    await signIn(page, admin);
    await page.goto('/customers');
  });

  base.afterEach(async ({}, testInfo) => {
    console.log(`afterEach: clean up after "${testInfo.title}"`);
  });

  base('lists customers', async ({ page }) => {
    await expect(
      page.getByRole('heading', { name: 'Customers' }),
    ).toBeVisible();
  });

  base('health answers', async ({ request }) => {
    expect((await request.get('/api/health')).ok()).toBe(true);
  });
});

// A fixture: setup and teardown in one place, made on demand.
const test = base.extend<{ customersPage: Page }>({
  customersPage: async ({ page }, use, testInfo) => {
    console.log(`fixture: customers for "${testInfo.title}"`);
    await signIn(page, admin);
    await page.goto('/customers');
    await use(page);
    console.log(`fixture: clean up after "${testInfo.title}"`);
  },
});

test.describe('fixtures: order what you need', () => {
  test('lists customers', async ({ customersPage }) => {
    await expect(
      customersPage.getByRole('heading', { name: 'Customers' }),
    ).toBeVisible();
  });

  test('health answers', async ({ request }) => {
    expect((await request.get('/api/health')).ok()).toBe(true);
  });
});
