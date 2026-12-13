import { test, expect } from '@playwright/test';

// baseURL comes from playwright.config.ts, so the path is enough.
test('Orderly is healthy', async ({ request }) => {
  const response = await request.get('/api/health');

  await expect(response).toBeOK();
  expect(await response.json()).toEqual({
    status: 'ok',
    version: '0.1.0',
  });
});
