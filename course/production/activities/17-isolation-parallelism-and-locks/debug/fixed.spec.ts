import { test, expect } from '@playwright/test';

// Every test gets a fresh context, so every test signs in.
test.beforeEach(async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('manager@orderly.test');
  await page.getByLabel('Password').fill('orderly123');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
});

test('the dashboard opens', async ({ page }) => {
  await expect(
    page.getByRole('heading', { name: 'Dashboard' }),
  ).toBeVisible();
});

test('the customers page opens', async ({ page }) => {
  await page.goto('/customers');
  await expect(page).toHaveURL(/\/customers$/);
  await expect(
    page.getByRole('heading', { name: 'Customers' }),
  ).toBeVisible();
});
