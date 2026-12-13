import { test as setup } from '@playwright/test';
import { uiAuthFile } from './auth-files';

// The slow way, kept only to compare durations.
setup('log in through the UI', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('admin@orderly.test');
  await page.getByLabel('Password').fill('orderly123');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL('**/dashboard');

  await page.context().storageState({ path: uiAuthFile });
});
