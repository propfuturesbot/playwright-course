import { test, expect } from '@playwright/test';

test('where the time went', async ({ request }, testInfo) => {
  const fast = await request.get('/api/health');
  const slow = await request.get('/api/health', {
    headers: { 'x-orderly-delay': '1500' },
  });
  await expect(fast).toBeOK();
  await expect(slow).toBeOK();

  // Times are in milliseconds, counted from startTime.
  const fastTiming = fast.timing();
  const slowTiming = slow.timing();
  await testInfo.attach('timings', {
    body: JSON.stringify({ fastTiming, slowTiming }, null, 2),
    contentType: 'application/json',
  });

  // The server waited: the first byte came late.
  expect(slowTiming.responseStart).toBeGreaterThanOrEqual(1500);
  expect(fastTiming.responseStart).toBeLessThan(1500);
});

test('who answered, and over what', async ({ request }) => {
  const response = await request.get('/api/health');

  const address = await response.serverAddr();
  expect(address?.port).toBe(4100);

  // Plain http: there is no TLS to describe.
  expect(await response.securityDetails()).toBeNull();
});
