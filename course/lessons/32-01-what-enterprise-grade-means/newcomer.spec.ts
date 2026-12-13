import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';
import { CustomersPage } from './customers-page';

// A newcomer's first test: no host, no raw locators, and a
// workspace and customer of its own.
test('a new customer shows in the list', async ({
  page,
  request,
}) => {
  const users = await createWorkspace(request);
  await signIn(page, users.admin);

  const name = `Day One ${test.info().workerIndex}-${Date.now()}`;
  const made = await page.request.post('/api/customers', {
    data: { name, email: 'day.one@example.test' },
  });
  expect(made.status()).toBe(201);

  const customers = new CustomersPage(page);
  await customers.goto();
  await customers.search.fill(name);
  await expect(customers.row(name)).toBeVisible();
});
