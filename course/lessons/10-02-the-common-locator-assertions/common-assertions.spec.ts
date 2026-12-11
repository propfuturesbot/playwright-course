import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test.beforeEach(async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
});

test('customers table: visible, text and count', async ({
  page,
}) => {
  await page.goto('http://localhost:4100/customers');

  const table = page.getByRole('table', { name: 'Customers' });
  await expect(table).toBeVisible();
  await expect(
    page.getByText('No customers match your filters.'),
  ).toBeHidden();

  // A header row plus ten customer rows.
  await expect(table.getByRole('row')).toHaveCount(11);

  const summary = page.getByText('Showing');
  await expect(summary).toHaveText(
    'Showing 1 to 10 of 60 customers',
  );
  await expect(summary).toContainText('of 60');
});

test('search box: value and focus', async ({ page }) => {
  await page.goto('http://localhost:4100/customers');

  const search = page.getByLabel('Search customers');
  await search.fill('Abbot');

  await expect(search).toHaveValue('Abbot');
  await expect(search).toBeFocused();
  await expect(page.getByText('Showing')).toHaveText(
    'Showing 1 to 5 of 5 customers',
  );
});

test('controls: checked, enabled, disabled, name', async ({
  page,
}) => {
  await page.goto('http://localhost:4100/customers');

  const avery = page.getByRole('checkbox', {
    name: 'Select Avery Abbot',
  });
  await expect(avery).not.toBeChecked();
  await avery.check();
  await expect(avery).toBeChecked();

  await expect(
    page.getByRole('button', { name: 'Previous' }),
  ).toBeDisabled();
  await expect(
    page.getByRole('button', { name: 'Next' }),
  ).toBeEnabled();

  const table = page.getByRole('table', { name: 'Customers' });
  const firstBox = table.getByRole('checkbox').first();
  await expect(firstBox).toHaveAccessibleName(
    'Select all customers on this page',
  );
});

test('order form: a field with an error', async ({ page }) => {
  await page.goto('http://localhost:4100/orders/new');
  await page.getByRole('button', { name: 'Place order' }).click();

  const customer = page.getByRole('combobox', {
    name: 'Customer',
  });
  await expect(customer).toHaveAttribute('aria-invalid', 'true');
  await expect(page.getByText('Choose a customer.')).toBeVisible();

  await expect(
    page.getByRole('spinbutton', { name: 'Quantity' }),
  ).toHaveValue('1');
  await expect(
    page.getByRole('radio', { name: 'Normal' }),
  ).toBeChecked();
});
