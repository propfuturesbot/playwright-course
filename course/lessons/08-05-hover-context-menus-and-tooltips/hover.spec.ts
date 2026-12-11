import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test.beforeEach(async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
});

test('hover opens a menu, then pick from it', async ({ page }) => {
  await page.goto('http://localhost:4100/playground/mouse');

  await page.getByRole('button', { name: 'Reports' }).hover();
  const menu = page.getByRole('menu', { name: 'Reports' });
  await menu
    .getByRole('menuitem', { name: 'Stock levels' })
    .click();

  await expect(
    page.getByText('Opened report: Stock levels'),
  ).toBeVisible();
});

test('a tooltip appears on hover', async ({ page }) => {
  await page.goto('http://localhost:4100/customers/cus_001');

  await page.getByRole('button', { name: 'Copy email' }).hover();

  await expect(page.getByRole('tooltip')).toHaveText(
    'Copy the email address to the clipboard',
  );
});

test('a right-click opens the context menu', async ({ page }) => {
  await page.goto('http://localhost:4100/playground/mouse');

  await page
    .getByText('Right-click the file')
    .click({ button: 'right' });
  const menu = page.getByRole('menu', { name: 'File actions' });
  await menu.getByRole('menuitem', { name: 'Duplicate' }).click();

  await expect(
    page.getByText('Last action: Duplicate'),
  ).toBeVisible();
});
