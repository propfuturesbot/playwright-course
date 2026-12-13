import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

const FEED = '**/api/live/orders';

// Three orders the test controls, in the feed's own format.
const testOrders = [
  { number: 'ORD-1', customer: 'Ada Test', total: 1250 },
  { number: 'ORD-2', customer: 'Bo Test', total: 4999 },
  { number: 'ORD-3', customer: 'Cy Test', total: 10000 },
];

test.beforeEach(async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
});

test('the feed shows three test orders', async ({ page }) => {
  // No server at all: the route answers in its place.
  await page.routeWebSocket(FEED, (ws) => {
    ws.onMessage((message) => {
      const { type } = JSON.parse(String(message));
      if (type !== 'subscribe') return;
      ws.send(JSON.stringify({ type: 'subscribed' }));
      for (const order of testOrders) {
        ws.send(JSON.stringify({ type: 'order', order }));
      }
    });
  });
  await page.goto('/playground/live');

  const feed = page.getByRole('list', { name: 'Live order feed' });
  await expect(
    page.getByRole('status', { name: 'Feed status' }),
  ).toHaveText('Feed: Live');
  await expect(feed.getByRole('listitem')).toHaveCount(3);
  // Newest first.
  await expect(feed.getByRole('listitem').first()).toContainText(
    'ORD-3Cy Test$100.00',
  );
  await expect(page.getByText('3 orders received')).toBeVisible();
});

test('the real feed, one message changed', async ({ page }) => {
  await page.routeWebSocket(FEED, (ws) => {
    const server = ws.connectToServer();
    // Page to server is still forwarded on its own.
    server.onMessage((message) => {
      const data = JSON.parse(String(message));
      if (data.type === 'order') data.order.customer = 'Changed';
      ws.send(JSON.stringify(data));
    });
  });
  await page.goto('/playground/live');

  const first = page
    .getByRole('list', { name: 'Live order feed' })
    .getByRole('listitem')
    .first();
  await expect(first).toContainText('Changed');
});

test('watch frames without mocking', async ({ page }) => {
  const received: string[] = [];
  page.on('websocket', (ws) => {
    ws.on('framereceived', (frame) => {
      received.push(String(frame.payload));
    });
  });
  await page.goto('/playground/live');

  await expect.poll(() => received.length).toBeGreaterThan(1);
  expect(JSON.parse(received[0]).type).toBe('subscribed');
  expect(JSON.parse(received[1]).type).toBe('order');
});
