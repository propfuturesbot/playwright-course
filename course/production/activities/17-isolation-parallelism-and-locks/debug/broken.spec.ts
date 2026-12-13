import { test, expect } from '@playwright/test';

// In order, in one worker: "so the second test is signed in".
test.describe.configure({ mode: 'default' });

test('sign in as the manager', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('manager@orderly.test');
  await page.getByLabel('Password').fill('orderly123');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
});

test('the customers page opens', async ({ page }) => {
  await page.goto('/customers');
  await expect(page).toHaveURL(/\/customers$/);
  await expect(
    page.getByRole('heading', { name: 'Customers' }),
  ).toBeVisible();
});
