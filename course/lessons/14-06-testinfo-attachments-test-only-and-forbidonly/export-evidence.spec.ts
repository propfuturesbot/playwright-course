import { test, expect } from '@playwright/test';
import { readFile, writeFile } from 'node:fs/promises';
import { signIn } from '../_shared/sign-in';

test('export customers as CSV', async ({ page }, testInfo) => {
  // Facts about the running test.
  console.log(`${testInfo.title} | ${testInfo.project.name}`);
  console.log(`attempt ${testInfo.retry + 1}`);

  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  await page.goto('/customers');

  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export CSV' }).click();
  const download = await downloadPromise;
  const csv = await readFile(await download.path(), 'utf8');

  // Evidence that stays with the test in the report.
  await testInfo.attach('customers.csv', {
    body: csv,
    contentType: 'text/csv',
  });

  // A path that belongs to this test only.
  const summary = testInfo.outputPath('summary.txt');
  const rows = csv.trim().split('\r\n').length - 1;
  await writeFile(summary, `${rows} customers\n`);
  await testInfo.attach('summary', { path: summary });

  expect(rows).toBe(60);
});

test('customers page opens', async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  await page.goto('/customers');
  await expect(
    page.getByRole('heading', { name: 'Customers' }),
  ).toBeVisible();
});
