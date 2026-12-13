import { test, expect } from '@playwright/test';

// Run it from the Testing sidebar with Show Browser on, then
// set a breakpoint on the click and choose Debug Test.
test('sign in and land on the dashboard', async ({ page }) => {
  await page.goto('/login');

  await page.getByLabel('Email').fill('admin@orderly.test');
  await page.getByLabel('Password').fill('orderly123');
  await page.getByRole('button', { name: 'Sign in' }).click();

  await expect(page).toHaveURL('/dashboard');
  await expect(
    page.getByRole('heading', { name: 'Dashboard' }),
  ).toBeVisible();
});
