import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

const admin = {
  email: 'admin@orderly.test',
  password: 'orderly123',
};

test.beforeEach(async ({ page }) => {
  await signIn(page, admin);
});

// The URL the agent finds with browser_network_requests.
test('the rates widget calls one endpoint', async ({ page }) => {
  const rates = page.waitForResponse('**/api/widgets/rates');
  await page.goto('/dashboard');

  expect((await rates).status()).toBe(200);
  const widget = page.getByRole('region', {
    name: 'Exchange rates',
  });
  await expect(widget).toContainText('USD to EUR');
});

// What the agent's browser_route call does, written as a test.
test('the widget shows a mocked rate', async ({ page }) => {
  await page.route('**/api/widgets/rates', (route) =>
    route.fulfill({
      json: {
        base: 'USD',
        asOf: '2026-01-15T09:00:00.000Z',
        rates: { EUR: 2 },
      },
    }),
  );
  await page.goto('/dashboard');

  const widget = page.getByRole('region', {
    name: 'Exchange rates',
  });
  await expect(widget.getByRole('listitem')).toHaveText([
    'USD to EUR2.0000',
  ]);
});
