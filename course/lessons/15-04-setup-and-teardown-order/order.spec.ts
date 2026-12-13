import { test, expect } from './fixtures';

test.beforeEach(async () => {
  console.log('beforeEach');
});

test('the new customer is in the table', async ({
  customersPage,
}) => {
  console.log('test: body');
  const table = customersPage.getByRole('table', {
    name: 'Customers',
  });
  await expect(table.getByRole('rowheader')).toHaveText([
    'Noa Quill',
  ]);
});

test('the customer exists in the API', async ({ customer }) => {
  console.log('test: body');
  expect(customer.id).toBe('cus_061');
});
