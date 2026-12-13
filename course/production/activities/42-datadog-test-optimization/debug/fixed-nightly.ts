import { test, expect } from '@playwright/test';

// The nightly suite. NIGHT says which night this run is.
const night = Number(process.env.NIGHT);

test('the health check answers', async ({ request }) => {
  expect((await request.get('/api/health')).ok()).toBe(true);
});

// A stable title; the night travels as an annotation.
test('the order list answers', async ({ request }) => {
  test.info().annotations.push({
    type: 'night',
    description: String(night),
  });
  await request.post('/api/auth/login', {
    data: { email: 'admin@orderly.test', password: 'orderly123' },
  });
  // Night 2 fails on purpose: Orderly's fault switch answers 503.
  const headers: Record<string, string> =
    night === 2 ? { 'x-orderly-fail': '503' } : {};
  const orders = await request.get('/api/orders', { headers });
  expect(orders.status()).toBe(200);
});
