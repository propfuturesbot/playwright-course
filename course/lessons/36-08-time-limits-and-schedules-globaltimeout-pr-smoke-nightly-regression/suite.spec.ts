import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test.beforeEach(async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
});

// Smoke: "is Orderly broken for everyone?" Short and fast.
test('the dashboard opens', { tag: '@smoke' }, async ({ page }) => {
  await page.goto('/dashboard');
  await expect(
    page.getByRole('heading', { name: 'Dashboard' }),
  ).toBeVisible();
});

test('customers can be searched', { tag: '@smoke' }, async ({
  page,
}) => {
  await page.goto('/customers');
  await page.getByLabel('Search customers').fill('Abbot');
  const table = page.getByRole('table', { name: 'Customers' });
  await expect(table.getByRole('rowheader')).toHaveCount(5);
});

// Regression only: the slow sales report waits about 3 s.
test('the sales report loads', async ({ page }) => {
  await page.goto('/dashboard');
  await expect(
    page.getByRole('table', { name: 'Sales by category' }),
  ).toBeVisible({ timeout: 10_000 });
});
