import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('http://localhost:4100/playground/locators');
});

test('label and placeholder find form fields', async ({
  page,
}) => {
  const promo = page.getByLabel('Promo code');
  await promo.fill('SPRING10');
  await expect(promo).toHaveValue('SPRING10');

  // This field has no label, only a placeholder.
  const search = page.getByPlaceholder('Search the catalog');
  await search.fill('desk');
  await expect(search).toHaveValue('desk');
});

test('alt text and title find what has no text', async ({
  page,
}) => {
  await expect(
    page.getByAltText('Warehouse floor plan'),
  ).toBeVisible();
  await expect(page.getByTitle('Stock keeping unit')).toHaveText(
    'SKU',
  );
});

test('text finds content that is not interactive', async ({
  page,
}) => {
  // Without exact: any case, and part of the text is enough.
  await expect(page.getByText('nothing VIEWED')).toBeVisible();

  // With exact: the whole text, in the same case.
  await expect(
    page.getByText('Nothing viewed', { exact: true }),
  ).toBeVisible();

  // A regular expression for text that changes.
  await expect(page.getByText(/^Cart: \d+ items?$/)).toHaveText(
    'Cart: 0 items',
  );
});
