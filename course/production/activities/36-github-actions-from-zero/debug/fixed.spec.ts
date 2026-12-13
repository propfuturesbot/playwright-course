import { test, expect } from '@playwright/test';

// Runs in the "Run the hosted tests" step. The workflow hands the
// repository secrets ADMIN_EMAIL and ADMIN_PASSWORD to that step as
// ORDERLY_ADMIN_EMAIL and ORDERLY_ADMIN_PASSWORD (Lecture 36.7).
const email = process.env.ORDERLY_ADMIN_EMAIL;
const password = process.env.ORDERLY_ADMIN_PASSWORD;

test('the admin signs in on the hosted copy', async ({ page }) => {
  // A fork's pull request gets no secrets: skip, do not fail.
  test.skip(!email || !password, 'No admin secret in this run');

  await page.goto('/login');
  await page.getByLabel('Email').fill(email!);
  await page.getByLabel('Password').fill(password!);
  await page.getByRole('button', { name: 'Sign in' }).click();

  await expect(
    page.getByRole('heading', { name: 'Dashboard' }),
  ).toBeVisible();
});
