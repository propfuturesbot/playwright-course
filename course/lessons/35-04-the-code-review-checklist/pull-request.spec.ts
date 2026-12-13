import { test, expect } from '@playwright/test';
import { ESLint } from 'eslint';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';
import { buildCustomer } from './customer-builder';
import { CustomersPage } from './customers-page';

// As submitted in the pull request.
test('customers test 1', async ({ page, request }) => {
  const users = await createWorkspace(request);
  await signIn(page, users.admin);
  const customers = new CustomersPage(page);

  await customers.add('Ines Moreau', 'ines@example.test');
  await customers.checkSaved();
  await expect(page).toHaveURL(/customers/);
});

// After review: a behaviour name, built data, the assertion here.
test('an admin adds a customer and sees its page', async ({
  page,
  request,
}) => {
  const users = await createWorkspace(request);
  await signIn(page, users.admin);
  const customers = new CustomersPage(page);
  const customer = buildCustomer();

  await customers.add(customer.name, customer.email);
  await expect(customers.heading(customer.name)).toBeVisible();
});

// The tools have nothing to say about either version.
test('lint passes both versions', async () => {
  const [result] = await new ESLint().lintFiles([__filename]);

  console.log(
    `ESLint: ${result.errorCount} errors, ` +
      `${result.warningCount} warnings`,
  );
  expect(result.errorCount + result.warningCount).toBe(0);
});
