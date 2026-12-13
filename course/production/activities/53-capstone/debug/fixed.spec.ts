import { test, expect } from '@playwright/test';

// Capstone, plan row 1 (orders, P1). A manager places orders;
// a viewer may not (plan row 2), so a viewer is the wrong user.
test('a placed order shows its number @p1', async ({ page }) => {
  const res = await page.request.post('/api/test/workspaces');
  const { email, password } = (await res.json()).users.manager;
  await page.request.post('/api/auth/login', { data: { email, password } });
  await page.goto('/orders/new');
  await page.getByRole('combobox', { name: 'Customer' }).fill('Avery');
  await page.getByRole('option', { name: 'Avery Abbot' }).click();
  await page
    .getByRole('group', { name: 'Line 1' })
    .getByRole('combobox', { name: 'Product' })
    .selectOption({ label: 'Notebook A5 ($4.50)' });

  await page.getByRole('button', { name: 'Place order' }).click();
  await page
    .getByRole('dialog', { name: 'Place order?' })
    .getByRole('button', { name: 'Place order' })
    .click();

  await expect(
    page.getByRole('heading', { name: 'Order ORD-1041' }),
  ).toBeVisible();
});
