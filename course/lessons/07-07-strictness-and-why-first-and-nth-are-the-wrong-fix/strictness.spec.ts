import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test.beforeEach(async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  await page.goto('http://localhost:4100/customers');
});

test('every row has its own actions button', async ({ page }) => {
  const actions = page.getByRole('button', { name: 'Actions for' });

  // Counting many elements is fine. Strictness is for actions.
  await expect(actions).toHaveCount(10);
});

test('open the menu of one row', async ({ page }) => {
  const row = page
    .getByRole('row')
    .filter({ hasText: 'Blake Birch' });
  await row.getByRole('button', { name: 'Actions for' }).click();

  const menu = page.getByRole('menu', {
    name: 'Actions for Blake Birch',
  });
  await expect(
    menu.getByRole('menuitem', { name: 'Delete' }),
  ).toBeVisible();
});
