import { test, expect } from '@playwright/test';

test('the demo admin signs in', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('admin@orderly.test');
  await page.getByLabel('Password').fill('orderly123');
  await page.getByRole('button', { name: 'Sign in' }).click();

  await expect(
    page.getByRole('heading', { name: 'Dashboard' }),
  ).toBeVisible();
});

test('a wrong password shows the inline error', async ({
  page,
}) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('admin@orderly.test');
  await page.getByLabel('Password').fill('not-the-password');
  await page.getByRole('button', { name: 'Sign in' }).click();

  await expect(page.getByRole('alert')).toHaveText(
    'Wrong email or password.',
  );
});
