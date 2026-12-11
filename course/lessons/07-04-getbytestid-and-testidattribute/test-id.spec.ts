import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('http://localhost:4100/playground/locators');
});

test('a test id where there is no role and no label', async ({
  page,
}) => {
  await expect(page.getByTestId('build-info')).toHaveText(
    'Build 0.1.0',
  );
});

test('a test id for the card, a role for the button', async ({
  page,
}) => {
  const chair = page.getByTestId('product-card-chr-210');
  await chair.getByRole('button', { name: 'Add to cart' }).click();

  await expect(page.getByText('Cart:')).toHaveText(
    'Cart: 1 item (Task chair)',
  );
});
