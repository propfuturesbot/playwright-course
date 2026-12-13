import { test, expect } from '@playwright/test';
import { CustomersPage } from './broken-pages';

test('search finds the customers of one company', async ({ page }) => {
  const made = await page.request.post('/api/test/workspaces');
  const { users } = await made.json();
  await page.request.post('/api/auth/login', {
    data: { email: users.admin.email, password: users.admin.password },
  });

  const customers = new CustomersPage(page);
  await customers.goto();
  await expect(customers.heading).toBeVisible();
  await customers.search.fill('Driftwood');
  await expect(page.getByText('Showing 1 to 4 of 4 customers')).toBeVisible();
});
