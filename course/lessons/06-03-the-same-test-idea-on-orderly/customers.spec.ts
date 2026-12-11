import { test, expect } from '@playwright/test';

test('a seeded customer is in the table', async ({ page }) => {
  // Sign in. Every Orderly test will need these steps.
  await page.goto('http://localhost:4100/login');
  await page.getByLabel('Email').fill('admin@orderly.test');
  await page.getByLabel('Password').fill('orderly123');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(
    page.getByRole('heading', { name: 'Dashboard' }),
  ).toBeVisible();

  // Open the customers page from the main menu.
  await page.getByRole('link', { name: 'Customers' }).click();

  // The seed data always has this customer.
  const table = page.getByRole('table', { name: 'Customers' });
  await expect(
    table.getByRole('link', { name: 'Avery Abbot' }),
  ).toBeVisible();
});
