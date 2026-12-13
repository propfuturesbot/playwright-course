import { test, expect } from '@framework/fixtures';

test('the customers list opens @smoke', async ({
  customersPage,
}) => {
  await customersPage.goto();
  await expect(customersPage.table).toBeVisible();
});
