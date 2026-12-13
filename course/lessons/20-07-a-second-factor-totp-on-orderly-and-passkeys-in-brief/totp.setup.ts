import path from 'node:path';
import { test as setup, expect } from '@playwright/test';
import { totp } from './totp';

const authFile = path.join(
  __dirname,
  '../../../playwright/.auth/totp.json',
);
// Orderly's documented test secret. A real project keeps its
// own in an environment variable or a secret store.
const secret =
  process.env.ORDERLY_TOTP_SECRET ??
  'ORDERLYTOTPDEMOSECRETFORTESTS234';

setup('sign in with password and code', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('totp@orderly.test');
  await page.getByLabel('Password').fill('orderly123');
  await page.getByRole('button', { name: 'Sign in' }).click();

  // The second step: the same code the app on a phone shows.
  const code = page.getByLabel('Authentication code');
  await expect(code).toBeVisible();
  await code.fill(totp(secret));
  await page.getByRole('button', { name: 'Verify' }).click();

  await page.waitForURL('**/dashboard');
  await page.context().storageState({ path: authFile });
});
