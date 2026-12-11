import { test, expect } from '@playwright/test';

test('the sign-in page has a heading', async ({ page }) => {
  await page.goto('http://localhost:4100/login');

  await expect(
    page.getByRole('heading', { name: 'Sign in' }),
  ).toBeVisible();
});

test('the button waits for both fields', async ({ page }) => {
  await page.goto('http://localhost:4100/login');
  const signIn = page.getByRole('button', { name: 'Sign in' });

  await expect(signIn).toBeDisabled();
  await page.getByLabel('Email').fill('admin@orderly.test');
  await page.getByLabel('Password').fill('orderly123');
  await expect(signIn).toBeEnabled();
});

test('a wrong password shows an error', async ({ page }) => {
  await page.goto('http://localhost:4100/login');
  await page.getByLabel('Email').fill('admin@orderly.test');
  await page.getByLabel('Password').fill('not-the-password');
  await page.getByRole('button', { name: 'Sign in' }).click();

  await expect(page.getByRole('alert')).toHaveText(
    'Wrong email or password.',
  );
});
