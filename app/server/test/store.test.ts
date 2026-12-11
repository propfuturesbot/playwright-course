import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, test } from 'node:test';
import { STORE_DETAILS } from '../src/catalog.ts';
import { freshWorkspace, startApp } from './helpers.ts';

interface StoreProduct { id: string; sku: string; name: string; price: number; stock: number; rating: number; reviewCount: number; image: string; categorySlug: string; inStock: boolean }

const checkout = (overrides: Record<string, unknown> = {}) => ({
  items: [{ sku: 'FUR-002', quantity: 1 }],
  contact: { name: 'Robin Vale', email: 'Robin.Vale@example.test' },
  shipping: { line1: '12 Harbour Road', city: 'Portsmouth', postcode: 'PO1 2AB', country: 'gb' },
  payment: { cardNumber: '4242 4242 4242 4242', expiry: '12/39', cvc: '123' },
  ...overrides,
});

describe('store', () => {
  let ctx: Awaited<ReturnType<typeof startApp>>;
  let ws: Awaited<ReturnType<typeof freshWorkspace>>;
  before(async () => {
    ctx = await startApp();
  });
  after(() => ctx.close());
  beforeEach(async () => {
    ws = await freshWorkspace(ctx.app);
  });

  test('seed details: every product has a description, a rating from 3.6 to 4.9 and reviews', () => {
    const details = Object.values(STORE_DETAILS);
    assert.equal(details.length, 24);
    for (const d of details) {
      assert.ok(d.description.length > 20);
      assert.ok(d.rating >= 3.6 && d.rating <= 4.9, `rating ${d.rating}`);
      assert.equal(Math.round(d.rating * 10) / 10, d.rating);
      assert.ok(Number.isInteger(d.reviewCount) && d.reviewCount > 0);
    }
  });

  test('catalog is public, shows active products only, pages and sorts', async () => {
    const res = await ctx.call<{ items: StoreProduct[]; page: number; pageSize: number; total: number }>('GET', '/api/store/products');
    assert.equal(res.status, 200);
    assert.equal(res.body.total, 22);
    assert.equal(res.body.page, 1);
    assert.equal(res.body.pageSize, 12);
    assert.equal(res.body.items.length, 12);
    const chair = (await ctx.call('GET', '/api/store/products?q=task%20chair')).body.items[0];
    assert.deepEqual(
      { sku: chair.sku, name: chair.name, price: chair.price, image: chair.image, categorySlug: chair.categorySlug, rating: chair.rating },
      { sku: 'FUR-002', name: 'Task chair', price: 18900, image: '/products/fur-002.webp', categorySlug: 'furniture', rating: 4.6 },
    );
    const furniture = await ctx.call('GET', '/api/store/products?category=furniture&pageSize=48');
    assert.equal(furniture.body.total, 6);
    assert.equal((await ctx.call('GET', '/api/store/products?category=Software&pageSize=48')).body.total, 6);
    const asc = (await ctx.call('GET', '/api/store/products?sort=price-asc&pageSize=48')).body.items as StoreProduct[];
    assert.ok(asc.every((p, i) => i === 0 || asc[i - 1]!.price <= p.price));
    const desc = (await ctx.call('GET', '/api/store/products?sort=price-desc')).body.items as StoreProduct[];
    assert.equal(desc[0]!.name, 'Standing desk');
    const byName = (await ctx.call('GET', '/api/store/products?sort=name&pageSize=3')).body.items as StoreProduct[];
    assert.deepEqual(byName.map((p) => p.name), ['Backup plan (1 year)', 'Bookshelf', 'Design suite licence']);
    const page2 = await ctx.call('GET', '/api/store/products?page=2');
    assert.equal(page2.body.items.length, 10);
    assert.equal((await ctx.call('GET', '/api/store/products?sort=cheap')).status, 422);
    assert.equal((await ctx.call('GET', '/api/store/products?pageSize=49')).status, 422);
    assert.equal((await ctx.call('GET', '/api/store/products?page=0')).status, 422);
  });

  test('one product by SKU, any case; inactive and unknown are 404', async () => {
    const res = await ctx.call<StoreProduct>('GET', '/api/store/products/fur-002');
    assert.equal(res.status, 200);
    assert.equal(res.body.name, 'Task chair');
    assert.equal((await ctx.call('GET', '/api/store/products/OFF-006')).status, 404); // prd_006 is inactive
    assert.equal((await ctx.call('GET', '/api/store/products/NOPE-1')).status, 404);
    const empty = await ctx.call<StoreProduct>('GET', '/api/store/products/FUR-006'); // prd_012 has no stock
    assert.equal(empty.body.stock, 0);
    assert.equal(empty.body.inStock, false);
  });

  test('categories: four with counts and images', async () => {
    const res = await ctx.call('GET', '/api/store/categories');
    assert.equal(res.status, 200);
    assert.deepEqual(
      res.body.items.map((c: { slug: string; productCount: number; image: string }) => [c.slug, c.productCount, c.image]),
      [
        ['office-supplies', 5, '/products/cat-office-supplies.webp'],
        ['furniture', 6, '/products/cat-furniture.webp'],
        ['electronics', 5, '/products/cat-electronics.webp'],
        ['software', 6, '/products/cat-software.webp'],
      ],
    );
  });

  test('checkout in a signed-in workspace: paid order, new customer, stock down, audit, last four only', async () => {
    const before = (await ws.viewer<StoreProduct>('GET', '/api/store/products/FUR-002')).body.stock;
    const res = await ws.viewer('POST', '/api/store/checkout', {
      json: checkout({ items: [{ sku: 'FUR-002', quantity: 1 }, { productId: 'prd_001', quantity: 2 }, { sku: 'fur-002', quantity: 1 }] }),
    });
    assert.equal(res.status, 201, res.text);
    assert.equal(res.body.orderNumber, 'ORD-1041');
    assert.equal(res.body.total, 2 * 18900 + 2 * 450);
    assert.equal(res.body.cardLast4, '4242');
    assert.equal(res.body.customerId, 'cus_061');

    const order = (await ws.admin('GET', `/api/orders/${res.body.orderId}`)).body;
    assert.equal(order.status, 'paid');
    assert.equal(order.customerName, 'Robin Vale');
    assert.equal(order.lines.length, 2);
    assert.match(order.note, /ending 4242/);
    assert.doesNotMatch(JSON.stringify(order), /4242424242424242|4242 4242/);
    const list = (await ws.admin('GET', '/api/orders?limit=1')).body.items[0];
    assert.equal(list.number, 'ORD-1041');

    const customer = (await ws.admin('GET', '/api/customers/cus_061')).body;
    assert.equal(customer.email, 'robin.vale@example.test');
    assert.equal(customer.country, 'GB');
    assert.equal((await ws.viewer<StoreProduct>('GET', '/api/store/products/FUR-002')).body.stock, before - 2);

    const audit = (await ws.admin('GET', '/api/audit')).body.items[0];
    assert.equal(audit.path, '/api/store/checkout');
    assert.equal(audit.status, 201);

    // The same email again: the customer is found, not created twice.
    const again = await ws.viewer('POST', '/api/store/checkout', { json: checkout() });
    assert.equal(again.body.customerId, 'cus_061');
    assert.equal(again.body.orderNumber, 'ORD-1042');
  });

  test('checkout without a session uses Demo Company', async () => {
    const res = await ctx.call('POST', '/api/store/checkout', {
      json: checkout({ contact: { name: 'Avery Abbot', email: 'avery.abbot@example.test' } }),
    });
    assert.equal(res.status, 201, res.text);
    assert.equal(res.body.customerId, 'cus_001');
  });

  test('declined card is 402, validation is 422, too many is 409', async () => {
    const declined = await ws.viewer('POST', '/api/store/checkout', {
      json: checkout({ payment: { cardNumber: '4000 0000 0000 0002', expiry: '12/39', cvc: '123' } }),
    });
    assert.equal(declined.status, 402);
    assert.equal(declined.body.error.code, 'card_declined');

    const other = await ws.viewer('POST', '/api/store/checkout', {
      json: checkout({ payment: { cardNumber: '5555 5555 5555 4444', expiry: '01/20', cvc: '12' } }),
    });
    assert.equal(other.status, 422);
    assert.ok(other.body.error.fields['payment.cvc']);

    const realLooking = await ws.viewer('POST', '/api/store/checkout', {
      json: checkout({ payment: { cardNumber: '5555 5555 5555 4444', expiry: '01/39', cvc: '123' } }),
    });
    assert.equal(realLooking.status, 422);
    assert.match(realLooking.body.error.fields['payment.cardNumber'], /test card/);

    const expired = await ws.viewer('POST', '/api/store/checkout', {
      json: checkout({ payment: { cardNumber: '4242424242424242', expiry: '01/20', cvc: '123' } }),
    });
    assert.equal(expired.status, 422);
    assert.ok(expired.body.error.fields['payment.expiry']);

    const missing = await ws.viewer('POST', '/api/store/checkout', {
      json: { items: [], contact: { name: '', email: 'nope' }, shipping: { line1: '', city: '', postcode: '', country: 'Britain' } },
    });
    assert.equal(missing.status, 422);
    for (const key of ['items', 'contact.name', 'contact.email', 'shipping.line1', 'shipping.country', 'payment']) {
      assert.ok(missing.body.error.fields[key], `fields.${key}`);
    }

    const unknown = await ws.viewer('POST', '/api/store/checkout', { json: checkout({ items: [{ sku: 'NOPE-1', quantity: 1 }] }) });
    assert.equal(unknown.status, 422);
    assert.ok(unknown.body.error.fields['items.0.sku']);

    const none = await ws.viewer('POST', '/api/store/checkout', { json: checkout({ items: [{ sku: 'FUR-006', quantity: 1 }] }) });
    assert.equal(none.status, 409);
    assert.equal(none.body.error.code, 'out_of_stock');
    assert.match(none.body.error.fields['items.0.quantity'], /out of stock/);

    const tooMany = await ws.viewer('POST', '/api/store/checkout', { json: checkout({ items: [{ sku: 'OFF-001', quantity: 99 }] }) });
    assert.equal(tooMany.status, 409);
    assert.match(tooMany.body.error.fields['items.0.quantity'], /Only 5/);

    // Nothing was created by the failures.
    assert.equal((await ws.admin('GET', '/api/orders')).body.total, 40);
  });
});
