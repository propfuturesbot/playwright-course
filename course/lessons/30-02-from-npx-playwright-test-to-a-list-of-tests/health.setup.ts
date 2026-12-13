import { test as setup, expect } from '@playwright/test';

console.log(`[pid ${process.pid}] importing health.setup.ts`);

setup('Orderly answers', async ({ request }) => {
  const response = await request.get('/api/health');
  await expect(response).toBeOK();
});
