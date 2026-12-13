import { test, expect } from '@playwright/test';

// AGENTS.md: "A viewer sees 'Delete customer' but the API answers
// 403." So the test tries the delete and checks it was refused.
test('a viewer cannot delete a customer', async ({ page }) => {
  const res = await page.request.post('/api/test/workspaces');
  const { email, password } = (await res.json()).users.viewer;
  await page.request.post('/api/auth/login', { data: { email, password } });
  await page.goto('/customers/cus_001');
  const heading = page.getByRole('heading', { name: 'Avery Abbot', level: 1 });
  await expect(heading).toBeVisible();

  page.once('dialog', (dialog) => dialog.accept());
  await page.getByRole('button', { name: 'Delete customer' }).click();

  await expect(
    page.getByRole('status', { name: 'Notifications' }),
  ).toContainText('You do not have permission to do that.');
  const check = await page.request.get('/api/customers/cus_001');
  expect(check.status()).toBe(200);
  await expect(heading).toBeVisible();
});
