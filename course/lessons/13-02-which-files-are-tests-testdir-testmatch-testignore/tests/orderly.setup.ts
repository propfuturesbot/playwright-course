import { test as setup, expect } from '@playwright/test';

setup('Orderly is up', async ({ request }) => {
  const response = await request.get('/api/version');
  await expect(response).toBeOK();
});
