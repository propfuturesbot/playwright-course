import { test, expect } from '@playwright/test';

test('the API answers', async ({ request }) => {
  const response = await request.get('/api/health');
  await expect(response).toBeOK();
});
