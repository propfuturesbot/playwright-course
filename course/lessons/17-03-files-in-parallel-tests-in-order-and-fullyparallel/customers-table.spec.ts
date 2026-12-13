import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

const names = [
  'Avery Abbot',
  'Avery Calloway',
  'Avery Ellery',
  'Avery Garrow',
  'Blake Birch',
  'Blake Draper',
  'Blake Fenwick',
  'Blake Holloway',
];

// Runs once per worker that runs a test from this file.
test.beforeAll(async ({}, testInfo) => {
  console.log(`beforeAll in worker ${testInfo.workerIndex}`);
});

test.beforeEach(async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
});

for (const name of names) {
  test(`find ${name}`, async ({ page }, testInfo) => {
    console.log(`${name} in worker ${testInfo.workerIndex}`);
    await page.goto('/customers');
    await page.getByLabel('Search customers').fill(name);

    const table = page.getByRole('table', { name: 'Customers' });
    await expect(
      table.getByRole('rowheader', { name }),
    ).toBeVisible();
  });
}
