import { test, expect } from '@playwright/test';

test('visible() skips the hidden copy', async ({ page }) => {
  await page.goto('http://localhost:4100/playground/locators');

  const apply = page.getByText('Apply coupon', { exact: true });
  await expect(apply).toHaveCount(2);

  await apply.visible().click();

  await expect(
    page.getByText('Coupon applied').visible(),
  ).toBeVisible();
});

test('getByRole skips hidden elements already', async ({
  page,
}) => {
  await page.goto('http://localhost:4100/playground/locators');

  await expect(
    page.getByRole('button', { name: 'Apply coupon' }),
  ).toHaveCount(1);
});
