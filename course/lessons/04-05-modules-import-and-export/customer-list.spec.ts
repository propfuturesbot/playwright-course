import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { fullName } from './customer-name';
import type { Person } from './customer-name';

const avery: Person = { first: 'Avery', last: 'Abbot' };

test('the customer is in the list', async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  await page.goto('/customers');

  await expect(
    page.getByRole('link', { name: fullName(avery) }),
  ).toBeVisible();
});
