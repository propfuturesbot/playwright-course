import { test, expect } from '@playwright/test';

test('signing in lands on the dashboard', async ({ page }) => {
  await page.goto('http://localhost:4100/login');
  await page.getByLabel('Email').fill('admin@orderly.test');
  await page.getByLabel('Password').fill('orderly123');
  await page.getByRole('button', { name: 'Sign in' }).click();

  await expect(page).toHaveURL('http://localhost:4100/dashboard');
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page).toHaveTitle('Dashboard · Orderly');
});

test('a guest is sent to the sign-in page', async ({ page }) => {
  await page.goto('http://localhost:4100/customers');

  await expect(page).toHaveURL(
    'http://localhost:4100/login?next=%2Fcustomers',
  );
  await expect(page).toHaveTitle('Sign in · Orderly');
});

test('the health endpoint answers OK', async ({ page }) => {
  const response = await page.request.get(
    'http://localhost:4100/api/health',
  );
  await expect(response).toBeOK();
});
