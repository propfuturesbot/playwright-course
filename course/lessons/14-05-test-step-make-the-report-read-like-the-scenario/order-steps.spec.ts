import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

// A helper step: the report shows one line, not its insides.
async function openNewOrder(page: Page) {
  await test.step('open a new order', async () => {
    await page.goto('/orders/new');
    await expect(
      page.getByRole('heading', { name: 'New order' }),
    ).toBeVisible();
  }, { box: true });
}

test('place an order for a customer', async ({
  page,
  request,
}) => {
  const users = await createWorkspace(request);
  await signIn(page, users.admin);
  await openNewOrder(page);

  await test.step('pick the customer', async () => {
    await page
      .getByRole('combobox', { name: 'Customer' })
      .fill('Avery');
    await page.getByRole('option', { name: 'Avery Abbot' }).click();
  }, { subtitle: 'Avery Abbot' });

  await test.step('add products', async () => {
    await page
      .getByRole('combobox', { name: 'Product' })
      .selectOption('Standing desk ($429.00)');
    await page.getByRole('button', { name: 'Increase' }).click();
    await expect(page.getByTestId('order-total')).toHaveText(
      '$858.00',
    );
  }, { params: { product: 'Standing desk', quantity: 2 } });

  await test.step.skip('add gift wrap', async () => {
    await page.getByRole('checkbox', { name: 'Gift wrap' }).check();
  });

  // A step can hand a value back to the test.
  const number = await test.step('submit', async () => {
    const place = { name: 'Place order' };
    await page.getByRole('button', place).click();
    const dialog = page.getByRole('dialog', {
      name: 'Place order?',
    });
    await dialog.getByRole('button', place).click();
    const heading = page.getByRole('heading', { name: /^Order / });
    await expect(heading).toBeVisible();
    return (await heading.textContent())?.replace('Order ', '');
  });

  expect(number).toBe('ORD-1041');
});
