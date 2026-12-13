import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// Known issue, ticket filed: the cart link's accessible name
// does not contain its visible text. Skip only that element,
// keep checking everything else on the shop page.
test('the shop, apart from the known cart link issue', async ({
  page,
}) => {
  await page.goto('/shop');
  await expect(page.getByRole('heading', { name: 'Shop' })).toBeVisible();

  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .exclude('.store-cart')
    .analyze();

  expect(results.violations).toEqual([]);
});
