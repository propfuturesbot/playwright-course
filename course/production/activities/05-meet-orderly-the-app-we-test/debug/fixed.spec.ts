import { test, expect } from '@playwright/test';

// A manager may create customers. Own workspace, so no clashes.
test('manager can create a customer', async ({ page }) => {
  const workspace = await page.request.post('/api/test/workspaces');
  const { users } = await workspace.json();
  const { manager } = users;
  await page.request.post('/api/auth/login', {
    data: { email: manager.email, password: manager.password },
  });

  await page.goto('/customers/new');
  await page.getByLabel('Name').fill('Noor Haddad');
  await page.getByLabel('Email').fill('noor.haddad@example.test');
  await page.getByRole('button', { name: 'Save' }).click();

  await expect(
    page.getByRole('status', { name: 'Notifications' }),
  ).toContainText('Customer saved');
});
