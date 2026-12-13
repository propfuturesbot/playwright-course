import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test.beforeEach(async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  await page.goto('/orders');
});

test('the orders page opens', async ({ page }) => {
  await expect(
    page.getByRole('heading', { name: 'Orders', level: 1 }),
  ).toBeVisible();
});

test('ORD-1040 is listed', async ({ page }) => {
  await expect(
    page.getByRole('row', { name: /ORD-1040/ }),
  ).toBeVisible();
});

test('a new order can be started', async ({ page }) => {
  await page.getByRole('link', { name: 'New order' }).click();
  await expect(page).toHaveURL(/\/orders\/new$/);
});
