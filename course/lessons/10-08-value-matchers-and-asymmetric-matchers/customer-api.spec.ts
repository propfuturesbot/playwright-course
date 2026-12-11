import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test.beforeEach(async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
});

test('one customer: only the parts that matter', async ({
  page,
}) => {
  const response = await page.request.get(
    'http://localhost:4100/api/customers/cus_001',
  );
  const customer = await response.json();

  expect(customer).toMatchObject({
    id: 'cus_001',
    name: 'Avery Abbot',
    status: 'active',
  });
  expect(customer).toEqual(
    expect.objectContaining({
      email: expect.stringContaining('@example.test'),
      createdAt: expect.any(String),
      version: expect.any(Number),
    }),
  );
});

test('a search: length and contents', async ({ page }) => {
  const response = await page.request.get(
    'http://localhost:4100/api/customers?q=Abbot',
  );
  const body = await response.json();

  expect(body.total).toBe(5);
  expect(body.items).toHaveLength(5);
  expect(body.items).toContainEqual(
    expect.objectContaining({ name: 'Imani Abbot' }),
  );

  const names = body.items.map(
    (item: { name: string }) => item.name,
  );
  expect(names).toEqual(
    expect.arrayContaining(['Avery Abbot', 'Glenn Abbot']),
  );
});

test('a discounted order total', async ({ page }) => {
  const response = await page.request.get(
    'http://localhost:4100/api/orders/ord_024',
  );
  const order = await response.json();

  expect(order).toMatchObject({
    number: 'ORD-1024',
    subtotal: 49725,
    discountPercent: 10,
  });
  // 10% off $497.25 is $447.525; the server rounds to the cent.
  expect({ dollars: order.total / 100 }).toEqual({
    dollars: expect.closeTo(447.525, 1),
  });
});
