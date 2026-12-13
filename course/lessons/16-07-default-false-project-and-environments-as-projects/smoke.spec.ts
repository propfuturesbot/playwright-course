import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test('the dashboard opens', async ({ page, baseURL }) => {
  console.log(`dashboard on ${baseURL}`);
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  await page.goto('/dashboard');
  await expect(
    page.getByRole('heading', { name: 'Dashboard' }),
  ).toBeVisible();
});
