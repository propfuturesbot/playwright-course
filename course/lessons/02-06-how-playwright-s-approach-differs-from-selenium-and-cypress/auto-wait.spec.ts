import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

const admin = {
  email: 'admin@orderly.test',
  password: 'orderly123',
};

test('the click waits for the button by itself', async ({
  page,
}) => {
  await signIn(page, admin);
  await page.goto('/playground/waiting');

  // Switched off for the first 3 seconds after the page loads.
  const confirm = page.getByRole('button', {
    name: 'Confirm booking',
  });
  await expect(confirm).toBeDisabled();

  // No sleep and no wait call: the click waits on its own.
  await confirm.click();

  // The assertion waits too, until the text is there.
  await expect(page.getByText('Booking confirmed')).toBeVisible();
});

test('every test starts in a fresh browser context', async ({
  page,
  context,
}) => {
  // The other test signed in. This context has no cookies.
  expect(await context.cookies()).toEqual([]);

  await page.goto('/dashboard');
  await expect(page).toHaveURL(/\/login/);
});
