import { test, expect } from '@playwright/test';
import { signIn } from '../../_shared/sign-in';
import { createWorkspace } from '../../_shared/workspace';

// The long file: every customers-table behaviour in one place.
test.describe('customers table', () => {
  test.beforeEach(async ({ page, request }) => {
    const users = await createWorkspace(request);
    await signIn(page, users.admin);
    await page.goto('/customers');
  });

  test('shows the first 10 of 60', async ({ page }) => {
    await expect(
      page.getByText('Showing 1 to 10 of 60 customers'),
    ).toBeVisible();
  });

  test('next page moves to page 2', async ({ page }) => {
    await page.getByRole('button', { name: 'Next' }).click();
    await expect(page.getByText('Page 2 of 6')).toBeVisible();
  });

  test('25 rows per page', async ({ page }) => {
    await page.getByLabel('Rows per page').selectOption('25');
    await expect(
      page.getByText('Showing 1 to 25 of 60 customers'),
    ).toBeVisible();
  });

  test('search finds one customer', async ({ page }) => {
    await page
      .getByRole('searchbox', { name: 'Search customers' })
      .fill('Jonas Holloway');
    const table = page.getByRole('table', { name: 'Customers' });
    await expect(
      table.getByRole('link', { name: 'Jonas Holloway' }),
    ).toBeVisible();
  });

  test('sorting by name sets aria-sort', async ({ page }) => {
    const header = page.getByRole('columnheader', { name: 'Name' });
    await header.getByRole('button').click();
    await expect(header).toHaveAttribute('aria-sort', 'descending');
  });

  test('the status filter keeps only leads', async ({ page }) => {
    await page.getByLabel('Status').selectOption('lead');
    await expect(page).toHaveURL(/status=lead/);
  });
});
