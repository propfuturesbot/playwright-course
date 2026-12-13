// spec: course/lessons/49-03-planner-from-a-request-to-a-spec/
//   specs/customers.md
// seed: course/lessons/49-02-the-seed-test-using-our-fixtures/
//   seed.spec.ts
import {
  test,
  expect,
} from '../../49-02-the-seed-test-using-our-fixtures/fixtures';

test.describe('Creating customers', () => {
  test('Create a customer with the required fields', async ({
    page,
  }) => {
    // 1. Open `/customers/new`
    await page.goto('/customers/new');

    // 2. Fill "Name" with "Noor Haddad"
    await page
      .getByRole('textbox', { name: 'Name' })
      .fill('Noor Haddad');

    // 3. Fill "Email" with "noor.haddad@example.test"
    await page
      .getByRole('textbox', { name: 'Email' })
      .fill('noor.haddad@example.test');

    // 4. Click "Save"
    await page.getByRole('button', { name: 'Save' }).click();

    await expect(
      page.getByRole('heading', { name: 'Noor Haddad' }),
    ).toBeVisible();
    await expect(page.getByText('Customer saved')).toBeVisible();
  });
});
