import { test, expect } from '@playwright/test';
import * as allure from 'allure-js-commons';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

// The runtime API: business steps, an owner, tags, and the
// downloaded invoice attached to the test page.
test('place an order', async ({ page, request }) => {
  await allure.owner('Orders team');
  await allure.tags('orders', 'smoke');
  await allure.severity('critical');

  await allure.step('Sign in as an admin', async () => {
    const users = await createWorkspace(request);
    await signIn(page, users.admin);
  });

  await allure.step('Fill in the order form', async () => {
    await page.goto('/orders/new');
    await page
      .getByRole('combobox', { name: 'Customer' })
      .fill('Avery Abbot');
    await page.getByRole('option', { name: 'Avery Abbot' }).click();
    await page
      .getByRole('combobox', { name: 'Product' })
      .selectOption({ label: 'Notebook A5 ($4.50)' });
  });

  await allure.step('Place the order', async () => {
    await page.getByRole('button', { name: 'Place order' }).click();
    await page
      .getByRole('dialog', { name: 'Place order?' })
      .getByRole('button', { name: 'Place order' })
      .click();
    await expect(
      page.getByRole('heading', { name: 'Order ORD-1041' }),
    ).toBeVisible();
  });

  await allure.step('Download the invoice', async () => {
    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('link', { name: 'Download PDF' }).click();
    const download = await downloadPromise;
    const file = test.info().outputPath('invoice.pdf');
    await download.saveAs(file);
    await allure.attachmentPath('invoice-ORD-1041.pdf', file, {
      contentType: 'application/pdf',
    });
  });
});

// The same ideas without the Allure API: labels in the title,
// Playwright's own test.step and attach. Allure shows them too.
test(
  'orders list opens @allure.label.owner:Orders_team',
  { tag: '@orders' },
  async ({ page, request }) => {
    const users = await createWorkspace(request);
    await signIn(page, users.admin);

    await test.step('Open the orders list', async () => {
      await page.goto('/orders');
      await expect(
        page.getByRole('link', { name: 'ORD-1040' }),
      ).toBeVisible();
    });

    await test.info().attach('orders page', {
      body: await page.screenshot(),
      contentType: 'image/png',
    });
  },
);
