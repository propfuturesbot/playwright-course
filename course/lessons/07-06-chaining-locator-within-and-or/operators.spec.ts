import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

const locatorsPage = 'http://localhost:4100/playground/locators';

test('chaining: a button inside one region', async ({ page }) => {
  await page.goto(locatorsPage);

  const shipping = page.getByRole('region', {
    name: 'Shipping address',
  });
  await shipping.getByRole('button', { name: 'Save' }).click();

  await expect(shipping).toContainText('Saved shipping address');
});

test('within: the same idea, button first', async ({ page }) => {
  await page.goto(locatorsPage);

  const billing = page.getByRole('region', {
    name: 'Billing address',
  });
  const edit = page
    .getByRole('button', { name: 'Edit' })
    .within(billing);
  await edit.click();

  await expect(billing).toContainText('Editing billing address');
});

test('and: two descriptions of one element', async ({ page }) => {
  await page.goto(locatorsPage);

  const lamp = page
    .getByRole('listitem')
    .and(page.getByTestId('product-card-lmp-330'));
  await lamp.getByRole('button', { name: 'Add to cart' }).click();

  await expect(page.getByText('Cart:')).toHaveText(
    'Cart: 1 item (Desk lamp)',
  );
});

test('or: whichever of two states is on screen', async ({
  page,
}) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  await page.goto('http://localhost:4100/playground/waiting');

  const waiting = page.getByText('Waiting for the courier...');
  const arrived = page.getByText('The courier has arrived');
  await expect(waiting.or(arrived)).toBeVisible();

  await expect(arrived).toBeVisible();
});
