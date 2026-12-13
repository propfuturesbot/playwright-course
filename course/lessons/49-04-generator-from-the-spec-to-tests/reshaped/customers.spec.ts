// The two generated tests, reshaped into our layers: the
// page object holds the locators, the test holds the intent.
import { test, expect } from './fixtures';

test.describe('Customers', () => {
  test('a new customer is saved', async ({
    page,
    customerForm,
  }) => {
    await customerForm.openNew();
    await customerForm.submit({
      name: 'Noor Haddad',
      email: 'noor.haddad@example.test',
    });

    await expect(
      page.getByRole('heading', { name: 'Noor Haddad' }),
    ).toBeVisible();
    await expect(
      page.getByRole('status', { name: 'Notifications' }),
    ).toContainText('Customer saved');
  });

  test('a customer can be renamed', async ({
    page,
    customerForm,
  }) => {
    await customerForm.openEdit('cus_001');
    await customerForm.submit({ name: 'Avery Abbot-Lane' });

    await expect(
      page.getByRole('heading', { name: 'Avery Abbot-Lane' }),
    ).toBeVisible();
  });
});
