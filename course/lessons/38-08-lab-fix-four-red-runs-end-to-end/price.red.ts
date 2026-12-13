import { test, expect } from '@playwright/test';
import { createWorkspace } from '../_shared/workspace';

// Red run 4, app bug: this file runs on Orderly's buggy
// build. The test is right; the order total is not.
test.use({ extraHTTPHeaders: { 'x-orderly-build': 'buggy' } });

test('two of a product cost twice its price', async ({
  request,
}) => {
  const { admin } = await createWorkspace(request);
  const headers = { Authorization: `Bearer ${admin.token}` };
  const products = await request.get('/api/products', { headers });
  const customers = await request.get('/api/customers', {
    headers,
  });
  const product = (await products.json()).items[0];
  const customer = (await customers.json()).items[0];
  const response = await request.post('/api/orders', {
    headers,
    data: {
      customerId: customer.id,
      lines: [{ productId: product.id, quantity: 2 }],
    },
  });
  expect(response.status()).toBe(201);
  const order = await response.json();
  expect(order.lines[0].lineTotal).toBe(product.price * 2);
});
