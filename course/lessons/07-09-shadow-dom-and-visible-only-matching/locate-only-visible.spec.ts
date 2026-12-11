import { test, expect } from '@playwright/test';

// New in 1.66: locators in this file find visible elements only.
test.use({ locateOnlyVisible: true });

test('locateOnlyVisible hides the hidden copy', async ({
  page,
}) => {
  await page.goto('http://localhost:4100/playground/locators');

  const apply = page.getByText('Apply coupon', { exact: true });
  await expect(apply).toHaveCount(1);
});
