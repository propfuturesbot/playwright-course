import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test('sign in with role locators only', async ({ page }) => {
  await page.goto('http://localhost:4100/login');

  // A password field has the role textbox too.
  const email = page.getByRole('textbox', { name: 'Email' });
  const password = page.getByRole('textbox', { name: 'Password' });
  await email.fill('admin@orderly.test');
  await password.fill('orderly123');
  await page.getByRole('button', { name: 'Sign in' }).click();

  await expect(
    page.getByRole('heading', { name: 'Dashboard' }),
  ).toBeVisible();
  await page.getByRole('link', { name: 'Customers' }).click();
  await expect(
    page.getByRole('heading', { name: 'Customers' }),
  ).toBeVisible();
});

test('the name option: string, exact and regex', async ({
  page,
}) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  await page.goto('http://localhost:4100/orders/new');

  // A string matches any part of the name, in any case.
  await expect(
    page.getByRole('button', { name: 'place order' }),
  ).toBeVisible();

  // exact: the whole name, same case.
  await expect(
    page.getByRole('link', { name: 'Cancel', exact: true }),
  ).toBeVisible();

  // A regular expression, here also case-insensitive.
  await expect(
    page.getByRole('button', { name: /^save draft$/i }),
  ).toBeVisible();
});
