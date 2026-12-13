import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

// A trace on every run of this file, so we always have one
// to read. Not for a real suite: 'on' is performance heavy.
test.use({ trace: 'on' });

test('place an order after a failed save', async ({
  page,
  request,
}) => {
  const users = await createWorkspace(request);
  await signIn(page, users.admin);

  await page.goto('/orders/new');
  await page
    .getByRole('combobox', { name: 'Customer' })
    .fill('Avery Abbot');
  await page.getByRole('option', { name: 'Avery Abbot' }).click();
  await page
    .getByRole('combobox', { name: 'Product' })
    .selectOption({ label: 'Notebook A5 ($4.50)' });

  const place = page.getByRole('button', { name: 'Place order' });
  const confirm = page
    .getByRole('dialog', { name: 'Place order?' })
    .getByRole('button', { name: 'Place order' });

  await test.step('first try: the API answers 500', async () => {
    // Orderly's fault switch: the page's next API calls fail.
    await page.localStorage.setItem('orderly.fail', '500');
    await place.click();
    await confirm.click();
    await expect(page.getByRole('alert')).toHaveText(
      'Forced failure: the x-orderly-fail header asked' +
        ' for status 500.',
    );
  });

  await test.step('second try: the save works', async () => {
    await page.localStorage.removeItem('orderly.fail');
    await place.click();
    await confirm.click();
    await expect(
      page.getByRole('status', { name: 'Notifications' }),
    ).toContainText('Order ORD-1041 placed');
  });
});
