import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

// A customer says checkout broke last week. This test places
// an order the way a person does and checks what was saved.
test('a placed order keeps the total of its lines', async ({
  page,
  request,
}) => {
  const users = await createWorkspace(request);
  await signIn(page, users.admin);
  await page.goto('/orders/new');

  await page
    .getByRole('combobox', { name: 'Customer' })
    .fill('Avery');
  await page.getByRole('option', { name: 'Avery Abbot' }).click();
  const line = page.getByRole('group', { name: 'Line 1' });
  await line
    .getByRole('combobox', { name: 'Product' })
    .selectOption({ label: 'Notebook A5 ($4.50)' });
  await line.getByLabel('Quantity').fill('3');

  await page.getByRole('button', { name: 'Place order' }).click();
  await page
    .getByRole('dialog', { name: 'Place order?' })
    .getByRole('button', { name: 'Place order' })
    .click();

  // The saved order's own page, not the form we just filled.
  await expect(
    page.getByRole('heading', { name: /^Order ORD-/ }),
  ).toBeVisible();
  // Three notebooks at $4.50: the saved order must say $13.50.
  await expect(page.getByTestId('order-total')).toHaveText(
    '$13.50',
  );
});
