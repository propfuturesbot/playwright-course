import {
  test,
  expect,
} from '../49-02-the-seed-test-using-our-fixtures/fixtures';

// The test the healer is given. Its stale version asked for a
// button named "Submit order"; the healed version below uses
// the name the app shows today: "Place order".
test.describe('Placing orders', () => {
  test('Place an order for one product', async ({ page }) => {
    await page.goto('/orders/new');

    const customer = page.getByRole('combobox', {
      name: 'Customer',
    });
    await customer.fill('Avery');
    await page.getByRole('option', { name: 'Avery Abbot' }).click();
    await page
      .getByRole('combobox', { name: 'Product' })
      .selectOption({ label: 'Notebook A5 ($4.50)' });

    await page.getByRole('button', { name: 'Place order' }).click();
    const confirm = page.getByRole('dialog', {
      name: 'Place order?',
    });
    await confirm
      .getByRole('button', { name: 'Place order' })
      .click();

    await expect(
      page.getByRole('heading', { name: /^Order ORD-\d+$/ }),
    ).toBeVisible();
  });
});
