import { test, expect } from '@playwright/test';

// Written by the agent after its MCP session (scratch Orderly
// on port 4171). browser_network_requests had listed the call as
// [GET] http://localhost:4171/api/widgets/rates => [200] OK
// Fixed: the pattern from its browser_route call, any host.
test.beforeEach(async ({ page }) => {
  await page.request.post('/api/auth/login', {
    data: { email: 'admin@orderly.test', password: 'orderly123' },
  });
});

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

  const widget = page.getByRole('region', { name: 'Exchange rates' });
  await expect(widget.getByRole('listitem')).toHaveText([
    'USD to EUR2.0000',
  ]);
});
