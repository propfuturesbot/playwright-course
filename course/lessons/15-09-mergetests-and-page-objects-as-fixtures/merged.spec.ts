import { test, expect } from './fixtures';
import { signIn } from '../_shared/sign-in';

test('search my customers, then open orders', async ({
  page,
  workspace,
  customersPage,
  ordersPage,
}) => {
  await signIn(page, workspace.admin);

  await customersPage.goto();
  await customersPage.searchFor('Avery');
  await expect(customersPage.names).toHaveCount(6);

  await ordersPage.goto();
  await expect(ordersPage.heading).toBeVisible();
  await expect(ordersPage.newOrder).toBeVisible();
});
