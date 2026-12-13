import { test, expect } from './role-fixtures';

test('admin and viewer as fixtures', async ({
  adminPage,
  viewerPage,
}) => {
  await adminPage.goto('/orders/ord_012');
  await adminPage
    .getByRole('button', { name: 'Mark paid' })
    .click();
  await expect(adminPage.getByText('Status: Paid')).toBeVisible();

  await viewerPage.goto('/orders/ord_012');
  await expect(viewerPage.getByText('Status: Paid')).toBeVisible();
});
