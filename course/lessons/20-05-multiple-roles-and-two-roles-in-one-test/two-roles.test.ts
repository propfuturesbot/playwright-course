import { test, expect } from '@playwright/test';
import { authFile } from './auth-files';

test('the viewer sees what the admin changed', async ({
  browser,
}) => {
  // Two contexts: two separate, signed-in users.
  const adminContext = await browser.newContext({
    storageState: authFile.admin,
  });
  const viewerContext = await browser.newContext({
    storageState: authFile.viewer,
  });
  const adminPage = await adminContext.newPage();
  const viewerPage = await viewerContext.newPage();

  await viewerPage.goto('/orders/ord_007');
  await expect(
    viewerPage.getByText('Status: Placed'),
  ).toBeVisible();

  await adminPage.goto('/orders/ord_007');
  await adminPage
    .getByRole('button', { name: 'Mark paid' })
    .click();
  await expect(adminPage.getByText('Status: Paid')).toBeVisible();

  await viewerPage.reload();
  await expect(viewerPage.getByText('Status: Paid')).toBeVisible();

  await adminContext.close();
  await viewerContext.close();
});
