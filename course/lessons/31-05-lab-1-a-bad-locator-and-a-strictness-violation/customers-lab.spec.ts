import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { CustomersPage } from './customers-page';

test.beforeEach(async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
});

test('open the new customer form', async ({ page }) => {
  const customers = new CustomersPage(page);
  await customers.goto();

  await customers.newCustomer.click();
  await expect(
    page.getByRole('heading', { name: 'New customer' }),
  ).toBeVisible();
});

test('open the actions of one customer', async ({ page }) => {
  const customers = new CustomersPage(page);
  await customers.goto();

  await customers.actionsFor('Avery Abbot').click();
  await expect(
    page.getByRole('menuitem', { name: 'Edit' }),
  ).toBeVisible();
});
