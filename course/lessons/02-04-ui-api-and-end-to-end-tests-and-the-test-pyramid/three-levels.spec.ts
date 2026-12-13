import { test, expect } from '@playwright/test';
import { createWorkspace } from '../_shared/workspace';
import { signIn } from '../_shared/sign-in';

// Same feature, three levels: the quantity on an Orderly order.

// API: the rule itself. No page, many cases, quick.
test('API: the service rejects quantity 0', async ({ request }) => {
  const { manager } = await createWorkspace(request);
  const order = (quantity: number) =>
    request.post('/api/orders', {
      headers: { Authorization: `Bearer ${manager.token}` },
      data: {
        customerId: 'cus_001',
        lines: [{ productId: 'prd_001', quantity }],
      },
    });

  const zero = await order(0);
  expect(zero.status()).toBe(422);
  const { error } = await zero.json();
  console.log('quantity 0:', zero.status(), error.fields);

  const one = await order(1);
  expect(one.status()).toBe(201);
  const saved = await one.json();
  expect(saved.lines[0].quantity).toBe(1);
  console.log('quantity 1:', one.status(), saved.number);
});

// UI: what a person sees and does on the form.
test('UI: plus makes it two notebooks', async ({ page }) => {
  const { manager } = await createWorkspace(page.request);
  await signIn(page, manager);
  await page.goto('/orders/new');

  const line = page.getByRole('group', { name: 'Line 1' });
  await line
    .getByRole('combobox', { name: 'Product' })
    .selectOption('Notebook A5 ($4.50)');
  await line.getByRole('button', { name: 'Increase' }).click();

  await expect(line.getByLabel('Quantity')).toHaveValue('2');
  await expect(page.getByTestId('order-subtotal')).toHaveText(
    '$9.00',
  );
});

// End to end: one whole journey, through to the invoice.
test('E2E: sign in, place an order, open its invoice', async ({
  page,
  context,
}) => {
  const { manager } = await createWorkspace(page.request);
  await page.goto('/login');
  await page.getByLabel('Email').fill(manager.email);
  await page.getByLabel('Password').fill(manager.password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL('/dashboard');

  await page.goto('/orders/new');
  await page
    .getByRole('combobox', { name: 'Customer' })
    .fill('Avery Abbot');
  await page.getByRole('option', { name: 'Avery Abbot' }).click();
  const line = page.getByRole('group', { name: 'Line 1' });
  await line
    .getByRole('combobox', { name: 'Product' })
    .selectOption('Notebook A5 ($4.50)');
  await line.getByRole('button', { name: 'Increase' }).click();
  await page.getByRole('button', { name: 'Place order' }).click();
  await page
    .getByRole('dialog', { name: 'Place order?' })
    .getByRole('button', { name: 'Place order' })
    .click();

  const heading = page.getByRole('heading', {
    name: /^Order ORD-/,
  });
  await expect(heading).toBeVisible();
  const title = await heading.textContent();
  const number = title?.replace('Order ', '');

  const invoicePromise = context.waitForEvent('page');
  await page.getByRole('link', { name: 'Open invoice' }).click();
  const invoice = await invoicePromise;
  await expect(invoice).toHaveTitle(`Invoice ${number} · Orderly`);
  await expect(invoice.getByTestId('invoice-total')).toHaveText(
    '$9.00',
  );
  console.log('invoice for', number);
});
