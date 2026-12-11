import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test.beforeEach(async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
});

test('a native select: by value, by label, several', async ({
  page,
}) => {
  await page.goto('http://localhost:4100/playground/inputs');

  const fruit = page.getByLabel('Favorite fruit');
  await fruit.selectOption('banana');
  await expect(fruit).toHaveValue('banana');

  await fruit.selectOption({ label: 'Cherry' });
  await expect(fruit).toHaveValue('cherry');

  const colors = page.getByLabel('Colors');
  await colors.selectOption(['red', 'blue']);
  await expect(colors).toHaveValues(['red', 'blue']);
});

test('a custom combobox: open it, pick by role', async ({
  page,
}) => {
  await page.goto('http://localhost:4100/customers');

  await page.getByRole('combobox', { name: 'Country' }).click();
  await page.getByRole('option', { name: 'Germany' }).click();

  await expect(
    page.getByText('Showing 1 to 8 of 8 customers'),
  ).toBeVisible();
});

test('an autocomplete: type, wait, pick', async ({ page }) => {
  await page.goto('http://localhost:4100/orders/new');

  const customer = page.getByRole('combobox', {
    name: 'Customer',
  });
  await customer.fill('Imani');
  // The options come from the server after a short pause.
  await page.getByRole('option', { name: 'Imani Abbot' }).click();

  await expect(customer).toHaveValue('Imani Abbot');
});
