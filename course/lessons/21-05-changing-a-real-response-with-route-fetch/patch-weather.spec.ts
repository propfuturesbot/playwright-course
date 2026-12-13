import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test.beforeEach(async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
});

test('keep the real weather, change one value', async ({
  page,
}) => {
  let original: Record<string, unknown> = {};
  await page.route('**/api/widgets/weather', async (route) => {
    const response = await route.fetch();
    const json = await response.json();
    original = { ...json };
    json.temperatureC = 41;
    await route.fulfill({ response, json });
  });

  await page.goto('/dashboard');

  const widget = page.getByRole('region', { name: 'Weather' });
  await expect(widget).toContainText('41 °C');
  await expect(widget).toContainText('Cloudy in Northbridge');
  expect(original.temperatureC).toBe(18);
});

test('the same with body and headers', async ({ page }) => {
  await page.route('**/api/widgets/weather', async (route) => {
    const response = await route.fetch();
    const json = await response.json();
    json.condition = 'Heatwave';
    await route.fulfill({
      response,
      body: JSON.stringify(json),
      headers: { ...response.headers(), 'x-patched': 'yes' },
    });
  });

  const weatherPromise = page.waitForResponse(
    '**/api/widgets/weather',
  );
  await page.goto('/dashboard');
  const delivered = await weatherPromise;

  expect(delivered.headers()['x-patched']).toBe('yes');
  await expect(
    page.getByRole('region', { name: 'Weather' }),
  ).toContainText('Heatwave in Northbridge');
});
