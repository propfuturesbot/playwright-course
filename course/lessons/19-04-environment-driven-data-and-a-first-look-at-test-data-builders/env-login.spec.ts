import { test, expect } from '@playwright/test';

// Secrets come from the environment, never from the source.
const email = process.env.ORDERLY_EMAIL;
const password = process.env.ORDERLY_PASSWORD;

test('sign in with the account from the environment', async ({
  page,
}) => {
  test.skip(
    !email || !password,
    'Set ORDERLY_EMAIL and ORDERLY_PASSWORD',
  );

  await page.goto('/login');
  await page.getByLabel('Email').fill(email ?? '');
  await page.getByLabel('Password').fill(password ?? '');
  await page.getByRole('button', { name: 'Sign in' }).click();

  await expect(
    page.getByRole('heading', { name: 'Dashboard' }),
  ).toBeVisible();
});
