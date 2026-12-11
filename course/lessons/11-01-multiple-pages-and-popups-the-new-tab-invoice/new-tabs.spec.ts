import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test.beforeEach(async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
});

test('the invoice opens in a new tab', async ({
  page,
  context,
}) => {
  await page.goto('http://localhost:4100/orders/ord_022');

  // Start waiting before the click. Note: no await yet.
  const invoicePromise = context.waitForEvent('page');
  await page.getByRole('link', { name: 'Open invoice' }).click();
  const invoice = await invoicePromise;

  await expect(invoice).toHaveTitle('Invoice ORD-1022 · Orderly');
  await expect(invoice.getByTestId('invoice-total')).toHaveText(
    '$258.00',
  );

  // The first tab is still there, and still usable.
  await expect(
    page.getByRole('heading', { name: 'Order ORD-1022' }),
  ).toBeVisible();
  expect(context.pages()).toHaveLength(2);
});

test('the help window is a popup', async ({ page }) => {
  await page.goto('http://localhost:4100/playground/windows');

  const helpPromise = page.waitForEvent('popup');
  await page
    .getByRole('button', { name: 'Open help window' })
    .click();
  const help = await helpPromise;

  await expect(
    help.getByRole('heading', { name: 'Orderly help' }),
  ).toBeVisible();
});

test('a popup sends a value back', async ({ page }) => {
  await page.goto('http://localhost:4100/playground/windows');

  const popupPromise = page.waitForEvent('popup');
  await page
    .getByRole('button', { name: 'Connect Ledgerline' })
    .click();
  const popup = await popupPromise;

  await popup.getByLabel('Account name').fill('north-shop');
  await popup.getByRole('button', { name: 'Allow access' }).click();

  // The popup closed itself; the first page has the answer.
  await expect(
    page.getByText('Connected as north-shop with code-north-shop'),
  ).toBeVisible();
});
