import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

test.beforeEach(async ({ page }) => {
  const users = await createWorkspace(page.request);
  await signIn(page, users.admin);
});

test('fake the vendors, keep Orderly real', async ({ page }) => {
  // Vendor 1: the rates service. Fully mocked, fixed answer.
  await page.route('**/api/widgets/rates', (route) =>
    route.fulfill({
      json: {
        base: 'USD',
        asOf: '2026-01-15T00:00:00.000Z',
        rates: { EUR: 1.2345 },
      },
    }),
  );
  // Vendor 2: the weather service is down today.
  await page.route('**/api/widgets/weather', (route) =>
    route.fulfill({ status: 503, body: 'Service unavailable' }),
  );

  // Everything else goes to the real Orderly server.
  const real: string[] = [];
  page.on('response', (response) => {
    const path = new URL(response.url()).pathname;
    if (path.startsWith('/api/') && !path.includes('/widgets/')) {
      real.push(`${response.status()} ${path}`);
    }
  });

  await page.goto('/dashboard');

  await expect(
    page.getByRole('region', { name: 'Exchange rates' }),
  ).toContainText('1.2345');
  await expect(
    page.getByText('Weather is unavailable.'),
  ).toBeVisible();
  // Orderly's own numbers come from Orderly's own API.
  await expect(
    page.getByRole('group', { name: 'Customers' }),
  ).toContainText('60');
  console.log('real Orderly calls:', [...new Set(real)]);
});

test('patch: keep the real shape, change one field', async ({
  page,
}) => {
  await page.route('**/api/widgets/weather', async (route) => {
    const response = await route.fetch();
    const json = await response.json();
    json.temperatureC = 41;
    await route.fulfill({ response, json });
  });

  await page.goto('/dashboard');

  const weather = page.getByRole('region', { name: 'Weather' });
  await expect(weather).toContainText('41 °C');
  await expect(weather).toContainText('Cloudy in Northbridge');
});
