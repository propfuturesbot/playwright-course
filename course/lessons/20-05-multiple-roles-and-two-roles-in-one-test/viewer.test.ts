import { test, expect } from '@playwright/test';
import { authFile } from './auth-files';

// Every test in this file runs as the viewer.
test.use({ storageState: authFile.viewer });

test('a viewer cannot mark an order paid', async ({ page }) => {
  await page.goto('/orders/ord_002');
  await page.getByRole('button', { name: 'Mark paid' }).click();

  await expect(
    page.getByRole('status', { name: 'Notifications' }),
  ).toContainText('You do not have permission to do that.');
  await expect(page.getByText('Status: Placed')).toBeVisible();
});
