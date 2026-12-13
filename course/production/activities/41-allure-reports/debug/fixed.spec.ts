import { test, expect } from '@playwright/test';
import * as allure from 'allure-js-commons';

// The invoice should appear in the Allure report, inside its step.
test('download the invoice of ORD-1040', async ({ page }) => {
  await allure.owner('Orders team');
  await allure.step('Open ORD-1040', async () => {
    await page.request.post('/api/auth/login', {
      data: { email: 'admin@orderly.test', password: 'orderly123' },
    });
    await page.goto('/orders');
    await page.getByRole('link', { name: 'ORD-1040' }).click();
    await expect(
      page.getByRole('heading', { name: 'Order ORD-1040' }),
    ).toBeVisible();
  });

  await allure.step('Download the invoice', async () => {
    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('link', { name: 'Download PDF' }).click();
    const download = await downloadPromise;
    // Save the file first, then attach the saved file by its path.
    const file = test.info().outputPath('invoice.pdf');
    await download.saveAs(file);
    await allure.attachmentPath('invoice-ORD-1040.pdf', file, {
      contentType: 'application/pdf',
    });
  });
});
