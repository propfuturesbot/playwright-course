import { test, expect } from '@playwright/test';

test.describe('Customers', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel('Email').fill('admin@orderly.test');
    await page.getByLabel('Password').fill('orderly123');
    await page.getByRole('button', { name: 'Sign in' }).click();
    await page.getByRole('link', { name: 'Customers' }).click();
  });

  test('shows a seeded customer', async ({ page }) => {
    const table = page.getByRole('table', { name: 'Customers' });
    await expect(
      table.getByRole('link', { name: 'Avery Abbot' }),
    ).toBeVisible();
  });

  test('search narrows the table', async ({ page }) => {
    await page.getByLabel('Search customers').fill('Abbot');

    const table = page.getByRole('table', { name: 'Customers' });
    await expect(
      table.getByRole('link', { name: 'Imani Abbot' }),
    ).toBeVisible();
  });
});
