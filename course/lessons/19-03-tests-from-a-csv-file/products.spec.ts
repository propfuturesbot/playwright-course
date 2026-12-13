import path from 'node:path';
import { test, expect } from '@playwright/test';
import { readCsv } from './read-csv';

// Read while the tests are collected: synchronously, at the top.
const records = readCsv(path.join(__dirname, 'products.csv'));

for (const record of records) {
  test(`product page: ${record.test_case}`, async ({ page }) => {
    await page.goto(`/shop/${record.sku}`);

    const product = page.getByRole('region', { name: record.name });
    await expect(
      product.getByRole('heading', { level: 1 }),
    ).toHaveText(record.name);
    await expect(product.getByText(record.price)).toBeVisible();
  });
}
