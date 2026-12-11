import { test, expect } from '@playwright/test';
import { readFile, stat } from 'node:fs/promises';
import { signIn } from '../_shared/sign-in';

test.beforeEach(async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
});

test('export the customers as CSV', async ({ page }, testInfo) => {
  await page.goto('http://localhost:4100/customers');

  // Ready first, then click. Note: no await yet.
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export CSV' }).click();
  const download = await downloadPromise;

  expect(download.suggestedFilename()).toBe('customers.csv');

  // Keep a copy in this test's own output folder.
  const file = testInfo.outputPath('customers.csv');
  await download.saveAs(file);
  await testInfo.attach('customers.csv', { path: file });

  const lines = (await readFile(file, 'utf8')).trim().split('\r\n');
  expect(lines[0]).toBe(
    'id,name,email,phone,company,country,status,tier,createdAt',
  );
  expect(lines).toHaveLength(61);

  // The first data row is the first row of the table.
  const table = page.getByRole('table', { name: 'Customers' });
  const firstName = table.getByRole('rowheader').first();
  await expect(firstName).toHaveText('Avery Abbot');
  expect(lines[1]).toContain('Avery Abbot');
});

test('download the invoice PDF', async ({ page }, testInfo) => {
  await page.goto('http://localhost:4100/orders/ord_022');

  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('link', { name: 'Download PDF' }).click();
  const download = await downloadPromise;

  expect(download.suggestedFilename()).toBe('invoice-ORD-1022.pdf');

  const file = testInfo.outputPath('invoice-ORD-1022.pdf');
  await download.saveAs(file);
  const { size } = await stat(file);
  expect(size).toBeGreaterThan(0);
});
