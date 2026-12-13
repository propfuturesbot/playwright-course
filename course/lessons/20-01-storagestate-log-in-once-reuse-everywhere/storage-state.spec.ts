import fs from 'node:fs';
import path from 'node:path';
import { test, expect } from '@playwright/test';

const authFile = path.join(
  __dirname,
  '../../../playwright/.auth/signed-in.json',
);

// Save first, then reuse. The next lecture moves the save
// into a setup project of its own.
test.describe.configure({ mode: 'serial' });

test('log in once and save the state', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('admin@orderly.test');
  await page.getByLabel('Password').fill('orderly123');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL('**/dashboard');

  await page.context().storageState({ path: authFile });

  const state = JSON.parse(fs.readFileSync(authFile, 'utf8'));
  const names = state.cookies.map((c: { name: string }) => c.name);
  console.log(`saved cookies: ${names.join(', ')}`);
  expect(names).toContain('orderly_session');
});

test.describe('every new context starts signed in', () => {
  test.use({ storageState: authFile });

  test('the dashboard, no login form', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(
      page.getByRole('heading', { name: 'Dashboard' }),
    ).toBeVisible();
  });

  test('the customers page too', async ({ page }) => {
    await page.goto('/customers');
    await expect(
      page.getByRole('heading', { name: 'Customers' }),
    ).toBeVisible();
  });
});
