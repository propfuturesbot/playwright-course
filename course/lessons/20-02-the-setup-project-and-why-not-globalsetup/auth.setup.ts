import path from 'node:path';
import { test as setup, expect } from '@playwright/test';

const authFile = path.join(
  __dirname,
  '../../../playwright/.auth/user.json',
);

setup('authenticate', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('admin@orderly.test');
  await page.getByLabel('Password').fill('orderly123');
  await page.getByRole('button', { name: 'Sign in' }).click();

  // The cookie is set once the app has moved on.
  await page.waitForURL('**/dashboard');
  await expect(
    page.getByRole('heading', { name: 'Dashboard' }),
  ).toBeVisible();

  await page.context().storageState({ path: authFile });
});
