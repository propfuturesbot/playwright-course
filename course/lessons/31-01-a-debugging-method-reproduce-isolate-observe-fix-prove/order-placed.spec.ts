import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

// The red order test from the night build. CI's server is
// slower than a laptop, so we reproduce that here: Orderly's
// delay switch makes every API call take one second.
test('a placed order shows its status', async ({
  page,
  request,
}) => {
  const users = await createWorkspace(request);
  await signIn(page, users.admin);

  await test.step('fill in the order', async () => {
    await page.goto('/orders/new');
    await page
      .getByRole('combobox', { name: 'Customer' })
      .fill('Avery Abbot');
    await page.getByRole('option', { name: 'Avery Abbot' }).click();
    await page
      .getByRole('combobox', { name: 'Product' })
      .selectOption({ label: 'Notebook A5 ($4.50)' });
  });

  await test.step('place it on a slow server', async () => {
    await page.evaluate(() =>
      localStorage.setItem('orderly.delay', '1000'),
    );
    await page.getByRole('button', { name: 'Place order' }).click();
    await page
      .getByRole('dialog', { name: 'Place order?' })
      .getByRole('button', { name: 'Place order' })
      .click();
  });

  await test.step('check the status', async () => {
    const status = page.getByTestId('order-status');
    await expect(status).toHaveText('Status: Placed');
  });
});
