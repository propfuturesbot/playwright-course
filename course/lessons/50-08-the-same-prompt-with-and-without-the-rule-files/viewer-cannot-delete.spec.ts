import { test, expect } from './fixtures';
import { signIn } from '../_shared/sign-in';

// The test we expect from session B (with the rule files):
// fixtures, a page object, data from a fresh workspace, and
// proof from both the screen and the API.
test('a viewer cannot delete a customer', async ({
  page,
  users,
  customerDetail,
}) => {
  await signIn(page, users.viewer);
  await customerDetail.open('cus_001');

  await customerDetail.deleteCustomer();

  await expect(customerDetail.notifications).toContainText(
    'You do not have permission to do that.',
  );
  const response = await page.request.get(
    '/api/customers/cus_001',
  );
  expect(response.status()).toBe(200);
  await expect(customerDetail.heading('Avery Abbot'))
    .toBeVisible();
});
