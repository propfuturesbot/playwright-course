import { test, expect } from '@playwright/test';

// The runner hands us a page in a fresh browser context.
// No launch, no close: the runner opens and cleans up.
test('sign in reaches the dashboard', async ({
  page,
  browserName,
  browser,
}) => {
  console.log(browserName, browser.version());

  await page.goto('/login');
  await page.getByLabel('Email').fill('admin@orderly.test');
  await page.getByLabel('Password').fill('orderly123');
  await page.getByRole('button', { name: 'Sign in' }).click();

  // A web-first assertion: it checks again until it passes.
  await expect(page).toHaveURL('/dashboard');
});
