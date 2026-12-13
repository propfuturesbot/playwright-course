import { test, expect } from './fixtures';
import { orderForNewCustomer } from './flows/new-customer-order';

// The test. Rule: it alone asserts the behaviour it is about.
test('an order for a new customer is placed', async ({
  page,
  api,
}) => {
  const customer = await orderForNewCustomer(
    page,
    api,
    'Notebook A5 ($4.50)',
  );

  await expect(page.getByTestId('order-status')).toHaveText(
    'Status: Placed',
  );
  await expect(
    page.getByRole('link', { name: customer.name }),
  ).toBeVisible();
});
