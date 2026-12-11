import { test, expect } from '@playwright/test';

// The same steps as legacy.spec.ts, as the docs recommend.
test('recommended locators on the locators page', async ({
  page,
}) => {
  await page.goto('http://localhost:4100/playground/locators');

  const billing = page.getByRole('region', {
    name: 'Billing address',
  });
  await billing.getByRole('button', { name: 'Save' }).click();
  await expect(billing).toContainText('Saved billing address');

  const shipping = page.getByRole('region', {
    name: 'Shipping address',
  });
  await shipping.getByRole('button', { name: 'Edit' }).click();
  await expect(shipping).toContainText('Editing shipping address');

  await page.getByRole('button', { name: 'Send feedback' }).click();

  const lamp = page
    .getByRole('listitem')
    .filter({ hasText: 'Desk lamp' });
  await lamp.getByRole('button', { name: 'Add to cart' }).click();
  await expect(page.getByText('Cart:')).toHaveText(
    'Cart: 1 item (Desk lamp)',
  );

  const south = page.getByRole('list', {
    name: 'Team South tickets',
  });
  await south
    .getByRole('listitem')
    .filter({ hasText: 'Closed' })
    .getByRole('button', { name: 'View' })
    .click();
  await expect(
    page.getByText('Viewing Team South: Closed'),
  ).toBeVisible();

  // The last resort: the plan box has no role, no label and no
  // data-testid, only data-qa. One short CSS attribute locator.
  const teamPlan = page.locator('[data-qa="plan-team"]');
  await teamPlan
    .getByRole('button', { name: 'Choose plan' })
    .click();
  await expect(page.getByText('Team plan chosen')).toBeVisible();
});
