import path from 'node:path';
import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

const hars = path.join(__dirname, 'hars');
// UPDATE_HAR=1 records against the real server; otherwise replay.
const update = process.env.UPDATE_HAR === '1';

test.beforeEach(async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
});

test('the widgets come from the recording', async ({ page }) => {
  await page.routeFromHAR(path.join(hars, 'widgets.har'), {
    url: '**/api/widgets/**',
    update,
  });

  await page.goto('/dashboard');

  await expect(
    page.getByRole('region', { name: 'Exchange rates' }),
  ).toContainText('USD to EUR');
  // The recorded payload file was edited: 18 became 25.
  await expect(
    page.getByRole('region', { name: 'Weather' }),
  ).toContainText(update ? '18 °C' : '25 °C');
});

test('a request missing from the HAR is aborted', async ({
  page,
}) => {
  // This recording holds the rates call only.
  await page.routeFromHAR(path.join(hars, 'rates-only.har'), {
    url: update ? '**/api/widgets/rates' : '**/api/widgets/**',
    update,
  });

  await page.goto('/dashboard');

  await expect(page.getByText('USD to EUR')).toBeVisible();
  // Live when recording; aborted on replay (not in the HAR).
  await expect(
    page.getByRole('region', { name: 'Weather' }),
  ).toContainText(
    update ? 'Cloudy in Northbridge' : 'Weather is unavailable.',
  );
});
