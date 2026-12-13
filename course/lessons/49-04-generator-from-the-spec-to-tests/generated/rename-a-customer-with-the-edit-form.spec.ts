// spec: course/lessons/49-03-planner-from-a-request-to-a-spec/
//   specs/customers.md
// seed: course/lessons/49-02-the-seed-test-using-our-fixtures/
//   seed.spec.ts
import {
  test,
  expect,
} from '../../49-02-the-seed-test-using-our-fixtures/fixtures';

test.describe('Editing customers', () => {
  test('Rename a customer with the Edit form', async ({ page }) => {
    // 1. Open `/customers/cus_001`
    await page.goto('/customers/cus_001');

    // 2. Click "Edit"
    await page.getByRole('link', { name: 'Edit' }).click();

    // 3. Fill "Name" with "Avery Abbot-Lane"
    await page
      .getByRole('textbox', { name: 'Name' })
      .fill('Avery Abbot-Lane');

    // 4. Click "Save"
    await page.getByRole('button', { name: 'Save' }).click();

    await expect(
      page.getByRole('heading', { name: 'Avery Abbot-Lane' }),
    ).toBeVisible();
    await expect(page.getByText('Customer saved')).toBeVisible();
  });
});
