import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test('the dashboard opens', async ({ page }) => {
  await signIn(page, {
    email: 'viewer@orderly.test',
    password: 'orderly123',
  });
  await page.goto('/dashboard');

  await expect(
    page.getByRole('heading', { name: 'Dashboard' }),
  ).toBeVisible();
});
