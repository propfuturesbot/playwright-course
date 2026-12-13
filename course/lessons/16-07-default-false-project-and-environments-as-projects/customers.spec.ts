import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test('the customers table loads', async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  await page.goto('/customers');
  await expect(page.getByText('Showing')).toHaveText(
    'Showing 1 to 10 of 60 customers',
  );
});
