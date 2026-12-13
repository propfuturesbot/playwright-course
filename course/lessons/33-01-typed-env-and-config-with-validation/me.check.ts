import { test, expect } from '@playwright/test';

// Run by env.config.ts: the token comes from the env module.
test('the token from the environment signs us in', async ({
  request,
}) => {
  const me = await request.get('/api/me');
  expect(me.status()).toBe(200);
});
