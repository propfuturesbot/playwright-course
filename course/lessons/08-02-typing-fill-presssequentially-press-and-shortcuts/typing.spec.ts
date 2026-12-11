import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test.beforeEach(async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
});

test('fill sets the whole value at once', async ({ page }) => {
  await page.goto('http://localhost:4100/playground/inputs');

  await page.getByLabel('Full name').fill('Ada Lovelace');
  await page.getByLabel('Quantity').fill('3');
  await page.getByLabel('Comment').fill('Call before noon');

  const summary = page.getByTestId('input-summary');
  await expect(summary).toContainText('"text": "Ada Lovelace"');
  await expect(summary).toContainText('"quantity": "3"');
  await expect(summary).toContainText('"Call before noon"');
});

test('fill takes a date as yyyy-mm-dd', async ({ page }) => {
  await page.goto('http://localhost:4100/orders/new');

  const shipAfter = page.getByLabel('Ship after');
  await shipAfter.fill('2026-02-02');

  await expect(shipAfter).toHaveValue('2026-02-02');
});

test('pressSequentially for a field that reads keys', async ({
  page,
}) => {
  await page.goto('http://localhost:4100/playground/inputs');

  // This field ignores a value set in one step: it builds the
  // number from key presses, so we press the keys one by one.
  const card = page.getByLabel('Card number');
  await card.pressSequentially('4242424242424242', { delay: 50 });

  await expect(card).toHaveValue('4242 4242 4242 4242');
  await expect(
    page.getByText('16 of 16 digits entered'),
  ).toBeVisible();
});

test('press sends single keys and shortcuts', async ({ page }) => {
  await page.goto('http://localhost:4100/playground/inputs');

  const area = page.getByRole('group', { name: 'Shortcut area' });
  await area.press('Control+K');

  const palette = page.getByRole('dialog', {
    name: 'Command palette',
  });
  await expect(palette).toBeVisible();
  const search = palette.getByLabel('Search commands');
  await search.fill('order');
  const results = palette.getByRole('list', { name: 'Results' });
  await expect(results.getByRole('button')).toHaveText([
    'Go to orders',
    'New order',
  ]);

  await search.press('Escape');
  await expect(palette).toBeHidden();
  await expect(area).toContainText('Last shortcut: Control+K');
});
