import { test, expect } from './fixtures';

test('a customer made by API shows in the table', async ({
  api,
  customersPage,
}) => {
  const made = await api.post('/api/customers', {
    name: 'Noor Haddad',
    email: 'noor.haddad@example.test',
  });
  expect(made.status).toBe(201);

  await customersPage.goto();
  await customersPage.search('Noor');

  await expect(
    customersPage.table.row('Noor Haddad'),
  ).toBeVisible();
});

test('an order for a new customer', async ({
  placeOrder,
  page,
}) => {
  await placeOrder.forNewCustomer(
    { name: 'Noor Haddad', email: 'noor.haddad@example.test' },
    'prd_001',
  );

  await expect(page.getByTestId('order-status')).toContainText(
    'Placed',
  );
});
