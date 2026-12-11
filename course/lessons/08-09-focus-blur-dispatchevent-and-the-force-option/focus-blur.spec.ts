import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test.beforeEach(async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
});

test('blur saves a field that saves on leaving', async ({
  page,
}) => {
  await page.goto('http://localhost:4100/playground/mouse');
  await page.getByText('Spring catalog').dblclick();

  const name = page.getByRole('textbox', { name: 'Project name' });
  await name.fill('Summer catalog');
  // Like clicking somewhere else: the field loses focus.
  await name.blur();

  await expect(name).toBeHidden();
  await expect(page.getByText('Summer catalog')).toBeVisible();
});

test('focus shows the tooltip a keyboard user sees', async ({
  page,
}) => {
  await page.goto('http://localhost:4100/playground/mouse');

  await page.getByRole('button', { name: 'Shipping info' }).focus();

  await expect(page.getByRole('tooltip')).toHaveText(
    'Orders placed before 2 PM ship the same day',
  );
});

test('a click waits until the overlay is gone', async ({
  page,
}) => {
  await page.goto('http://localhost:4100/playground/waiting');

  // An overlay covers this button for 2 seconds. The click
  // waits until the button would really receive it.
  await page.getByRole('button', { name: 'Send report' }).click();

  await expect(page.getByText('Report sent')).toBeVisible();
});
