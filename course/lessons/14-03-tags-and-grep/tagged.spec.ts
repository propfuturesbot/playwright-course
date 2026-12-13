import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test('sign in with the demo admin', {
  tag: '@smoke',
}, async ({ page }) => {
  await page.goto('/login');
  await page
    .getByRole('textbox', { name: 'Email' })
    .fill('admin@orderly.test');
  await page
    .getByRole('textbox', { name: 'Password' })
    .fill('orderly123');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(
    page.getByRole('heading', { name: 'Dashboard' }),
  ).toBeVisible();
});

test.describe('order form', {
  tag: ['@orders', '@regression'],
}, () => {
  test.beforeEach(async ({ page }) => {
    await signIn(page, {
      email: 'admin@orderly.test',
      password: 'orderly123',
    });
    await page.goto('/orders/new');
  });

  test('the form opens', { tag: '@smoke' }, async ({ page }) => {
    await expect(
      page.getByRole('heading', { name: 'New order' }),
    ).toBeVisible();
  });

  test('a line adds up', async ({ page }) => {
    await page
      .getByRole('combobox', { name: 'Product' })
      .selectOption('Task chair ($189.00)');
    await page.getByRole('button', { name: 'Increase' }).click();
    await expect(page.getByTestId('order-total')).toHaveText(
      '$378.00',
    );
  });
});
