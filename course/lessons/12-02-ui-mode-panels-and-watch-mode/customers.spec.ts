import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test.describe('Customers', () => {
  test.beforeEach(async ({ page }) => {
    await signIn(page, {
      email: 'admin@orderly.test',
      password: 'orderly123',
    });
    await page.goto('http://localhost:4100/customers');
  });

  test('lists ten of sixty', { tag: '@smoke' }, async ({
    page,
  }) => {
    await expect(page.getByText('Showing')).toHaveText(
      'Showing 1 to 10 of 60 customers',
    );
  });

  test('search narrows the table', async ({ page }) => {
    await page.getByLabel('Search customers').fill('Abbot');

    const table = page.getByRole('table', { name: 'Customers' });
    await expect(
      table.getByRole('link', { name: 'Imani Abbot' }),
    ).toBeVisible();
  });

  test('filter by status', { tag: '@filters' }, async ({
    page,
  }) => {
    await page.getByLabel('Status').selectOption('Lead');

    await expect(page.getByText('Showing')).toHaveText(
      'Showing 1 to 10 of 12 customers',
    );
  });

  test('the next page', async ({ page }) => {
    await page.getByRole('button', { name: 'Next' }).click();

    await expect(page.getByText('Page 2 of 6')).toBeVisible();
  });
});
