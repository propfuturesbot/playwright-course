import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

// Passes on the first attempt: the report calls it "passed".
test('the orders page opens', async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  await page.goto('/orders');
  await expect(
    page.getByRole('heading', { name: 'Orders' }),
  ).toBeVisible();
});
