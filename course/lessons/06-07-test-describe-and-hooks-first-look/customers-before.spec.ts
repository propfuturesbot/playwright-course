import { test, expect } from '@playwright/test';

// Before: both tests repeat the same five sign-in lines.

test('shows a seeded customer', async ({ page }) => {
  await page.goto('http://localhost:4100/login');
  await page.getByLabel('Email').fill('admin@orderly.test');
  await page.getByLabel('Password').fill('orderly123');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.getByRole('link', { name: 'Customers' }).click();

  const table = page.getByRole('table', { name: 'Customers' });
  await expect(
    table.getByRole('link', { name: 'Avery Abbot' }),
  ).toBeVisible();
});

test('search narrows the table', async ({ page }) => {
  await page.goto('http://localhost:4100/login');
  await page.getByLabel('Email').fill('admin@orderly.test');
  await page.getByLabel('Password').fill('orderly123');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.getByRole('link', { name: 'Customers' }).click();

  await page.getByLabel('Search customers').fill('Abbot');

  const table = page.getByRole('table', { name: 'Customers' });
  await expect(
    table.getByRole('link', { name: 'Imani Abbot' }),
  ).toBeVisible();
  await expect(
    table.getByRole('link', { name: 'Avery Calloway' }),
  ).toBeHidden();
});
