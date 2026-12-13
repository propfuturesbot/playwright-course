import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test.beforeEach(async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
});

test('the rates widget shows our fixed rate', async ({ page }) => {
  // Register the route before the page asks for the rates.
  await page.route('**/api/widgets/rates', async (route) => {
    await route.fulfill({
      json: {
        base: 'USD',
        asOf: '2026-01-15T00:00:00.000Z',
        rates: { EUR: 1.2345 },
      },
    });
  });

  await page.goto('/dashboard');

  const widget = page.getByRole('region', {
    name: 'Exchange rates',
  });
  await expect(widget.getByRole('listitem')).toHaveText([
    'USD to EUR1.2345',
  ]);
});

test('the widget survives a failing rates service', async ({
  page,
}) => {
  await page.route('**/api/widgets/rates', async (route) => {
    await route.fulfill({
      status: 503,
      body: 'Service unavailable',
    });
  });

  await page.goto('/dashboard');

  await expect(
    page.getByText('Rates are unavailable.'),
  ).toBeVisible();
});
