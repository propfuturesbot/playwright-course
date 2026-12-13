import { test, expect } from '@playwright/test';

// The healer's patch undone: 3 x $4.50 is $13.50, on the form
// and on the saved order. A wrong total must stay red.
test('an order for 3 notebooks keeps its total', async ({ page }) => {
  const res = await page.request.post('/api/test/workspaces');
  const { email, password } = (await res.json()).users.manager;
  await page.request.post('/api/auth/login', { data: { email, password } });
  await page.goto('/orders/new');
  await page.getByRole('combobox', { name: 'Customer' }).fill('Avery');
  await page.getByRole('option', { name: 'Avery Abbot' }).click();
  const line = page.getByRole('group', { name: 'Line 1' });
  await line
    .getByRole('combobox', { name: 'Product' })
    .selectOption({ label: 'Notebook A5 ($4.50)' });
  await line.getByLabel('Quantity').fill('3');
  const total = page.getByTestId('order-total');
  await expect(total).toHaveText('$13.50');

  await page.getByRole('button', { name: 'Place order' }).click();
  await page
    .getByRole('dialog', { name: 'Place order?' })
    .getByRole('button', { name: 'Place order' })
    .click();

  await expect(page.getByRole('heading', { name: /^Order ORD-\d+$/ }))
    .toBeVisible();
  await expect(total).toHaveText('$13.50');
});
