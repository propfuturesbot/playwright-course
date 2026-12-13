import { test, expect } from '@playwright/test';
import { CustomersPage } from './pages/customers-page';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

test.beforeEach(async ({ page, request }) => {
  const users = await createWorkspace(request);
  await signIn(page, users.admin);
});

test('search the customers through the page object', async ({
  page,
}) => {
  const customers = new CustomersPage(page);
  await customers.goto();
  await expect(customers.heading).toBeVisible();

  await customers.search('Avery');

  await expect(customers.table.row('Avery Abbot')).toBeVisible();
  await expect(customers.table.pager).toContainText(
    'Page 1 of 1',
  );
});

test('open the new customer form', async ({ page }) => {
  const customers = new CustomersPage(page);
  await customers.goto();

  await customers.newCustomerLink.click();

  await expect(page).toHaveURL(/\/customers\/new$/);
});
