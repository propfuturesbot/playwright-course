import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test('the orders table loads', async ({ page }) => {
  await signIn(page, {
    email: 'viewer@orderly.test',
    password: 'orderly123',
  });
  await page.goto('/orders');
  await expect(
    page.getByRole('table', { name: 'Orders' }),
  ).toBeVisible();
});
