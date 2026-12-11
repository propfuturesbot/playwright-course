import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test.beforeEach(async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
});

test('a plain click follows a link', async ({ page }) => {
  await page.goto('http://localhost:4100/orders');

  await page.getByRole('link', { name: 'New order' }).click();

  await expect(
    page.getByRole('heading', { name: 'New order' }),
  ).toBeVisible();
});

test('a double-click turns the name into a field', async ({
  page,
}) => {
  await page.goto('http://localhost:4100/playground/mouse');

  await page.getByText('Spring catalog').dblclick();
  const name = page.getByRole('textbox', { name: 'Project name' });
  await name.fill('Autumn catalog');
  await name.press('Enter');

  await expect(page.getByText('Autumn catalog')).toBeVisible();
});

test('a right-click opens the context menu', async ({ page }) => {
  await page.goto('http://localhost:4100/playground/mouse');

  await page
    .getByText('Right-click the file')
    .click({ button: 'right' });
  await page.getByRole('menuitem', { name: 'Archive' }).click();

  await expect(
    page.getByText('Last action: Archive'),
  ).toBeVisible();
});

test('position: click the left end of a slider', async ({
  page,
}) => {
  await page.goto('http://localhost:4100/playground/inputs');
  const volume = page.getByRole('slider', { name: 'Volume' });
  await expect(volume).toHaveValue('50');

  // x and y count from the top-left corner of the element.
  await volume.click({ position: { x: 1, y: 5 } });

  await expect(volume).toHaveValue('0');
});
