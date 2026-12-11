import { test, expect } from '@playwright/test';

test('the customers page lists ten of sixty', async ({ page }) => {
  await page.goto('http://localhost:4100/login');
  await page.getByLabel('Email').fill('admin@orderly.test');
  await page.getByLabel('Password').fill('orderly123');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.getByRole('link', { name: 'Customers' }).click();

  await expect(
    page.getByRole('heading', { name: 'Customers' }),
  ).toBeVisible();

  const summary = page.getByText('Showing');
  await expect(summary).toHaveText(
    'Showing 1 to 10 of 60 customers',
  );
});
