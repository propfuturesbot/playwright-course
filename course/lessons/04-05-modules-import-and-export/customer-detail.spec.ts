import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { fullName } from './customer-name';

test('the detail page has the name', async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  await page.goto('/customers/cus_001');

  const name = fullName({ first: 'Avery', last: 'Abbot' });
  await expect(
    page.getByRole('heading', { name, level: 1 }),
  ).toBeVisible();
});
