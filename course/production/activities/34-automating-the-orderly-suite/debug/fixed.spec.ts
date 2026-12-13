import { test, expect } from '@playwright/test';

test('a customer deleted in the UI is gone from the API', async ({
  page,
  request,
}) => {
  const made = await request.post('/api/test/workspaces');
  const { users } = await made.json();
  await page.request.post('/api/auth/login', {
    data: { email: users.admin.email, password: users.admin.password },
  });

  await test.step('UI: delete Avery Ingram', async () => {
    await page.goto('/customers/cus_021');
    page.once('dialog', (dialog) => dialog.accept());
    await page.getByRole('button', { name: 'Delete customer' }).click();
    await expect(page).toHaveURL('/customers');
  });

  await test.step('API: the customer is 404', async () => {
    // page.request shares the page's session cookie.
    const response = await page.request.get('/api/customers/cus_021');
    expect(response.status()).toBe(404);
  });
});
