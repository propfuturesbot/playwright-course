import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

// From the plan: orders are high risk, and the total is what the
// customer pays. The form shows a total; the saved order keeps it.
test('a placed order keeps the total the form showed', async ({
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
  const total = page.getByTestId('order-total');
  await expect(total).toHaveText('$13.50');

  await page.getByRole('button', { name: 'Place order' }).click();
  await page
    .getByRole('dialog', { name: 'Place order?' })
    .getByRole('button', { name: 'Place order' })
    .click();

  await expect(
    page.getByRole('heading', { name: 'Order ORD-1041' }),
  ).toBeVisible();
  await expect(total).toHaveText('$13.50');
});

test('a new customer is saved', async ({ page, request }) => {
  const users = await createWorkspace(request);
  await signIn(page, users.admin);
  await page.goto('/customers/new');

  await page.getByLabel('Name').fill('Rui Tanaka');
  await page.getByLabel('Email').fill('rui.tanaka@example.test');
  await page.getByRole('button', { name: 'Save' }).click();

  await expect(
    page.getByRole('heading', { name: 'Rui Tanaka' }),
  ).toBeVisible();
});
