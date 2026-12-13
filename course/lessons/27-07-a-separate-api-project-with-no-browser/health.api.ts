import { test, expect } from '@playwright/test';

test('health answers', async ({ request }) => {
  const response = await request.get('/api/health');

  await expect(response).toBeOK();
  expect((await response.json()).status).toBe('ok');
});
