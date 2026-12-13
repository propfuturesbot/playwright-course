import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';
import { findCustomers } from './flows/find-customers';
import { CustomersPage } from './pages/customers-page';

// The spec reads like the scenario: no locators, no sleeps.
test('search narrows the list to one company', async ({
  page,
  request,
}) => {
  const users = await createWorkspace(request);
  await signIn(page, users.admin);
  const customers = new CustomersPage(page);

  await findCustomers(customers, 'Driftwood');

  await expect(customers.rowCount).toHaveText(
    'Showing 1 to 4 of 4 customers',
  );
});
