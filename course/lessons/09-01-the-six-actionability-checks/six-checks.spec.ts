import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test.beforeEach(async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  // Every exercise on this page starts its timer on load.
  await page.goto('/playground/waiting');
});

test('Enabled: click waits for the button to switch on', async ({
  page,
}) => {
  const confirm = page.getByRole('button', {
    name: 'Confirm booking',
  });
  await expect(confirm).toBeDisabled();

  await confirm.click();
  await expect(page.getByText('Booking confirmed')).toBeVisible();
});

test('Stable: click waits for the button to stop moving', async ({
  page,
}) => {
  await page.getByRole('button', { name: 'Claim reward' }).click();
  await expect(page.getByText('Reward claimed')).toBeVisible();
});

test('Receives events: click waits for the overlay', async ({
  page,
}) => {
  await expect(page.getByTestId('cover-overlay')).toBeVisible();

  await page.getByRole('button', { name: 'Send report' }).click();
  await expect(page.getByText('Report sent')).toBeVisible();
});

test('Not inert and editable: fill waits for the region', async ({
  page,
}) => {
  const region = page.getByTestId('inert-region');
  await expect(region).toHaveAttribute('inert', '');

  const nickname = page.getByLabel('Nickname');
  await nickname.fill('Robin');
  await expect(nickname).toHaveValue('Robin');
  await expect(region).not.toHaveAttribute('inert');
});
