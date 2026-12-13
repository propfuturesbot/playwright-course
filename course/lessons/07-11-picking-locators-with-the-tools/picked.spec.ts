import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test.beforeEach(async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  await page.goto('http://localhost:4100/customers');
});

test('a picked locator that is good as it is', async ({
  page,
}) => {
  // Picked: getByRole('button', { name: 'Export CSV' })
  await expect(
    page.getByRole('button', { name: 'Export CSV' }),
  ).toBeEnabled();
});

test('a picked locator, edited by hand', async ({ page }) => {
  // Picked (UI mode and codegen):
  //   getByText('Copperline Works').first()
  // Two rows have this company; first() hides that. We say
  // which row we mean instead.
  const row = page
    .getByRole('row')
    .filter({ hasText: 'Blake Birch' });
  await expect(
    row.getByRole('cell', { name: 'Copperline Works' }),
  ).toBeVisible();
});
