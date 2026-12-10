import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, test } from 'node:test';
import { freshWorkspace, startApp } from './helpers.ts';

interface Order { id: string; number: string; status: string; customerId: string; priority: string; total: number }
interface Task { id: string; column: string; position: number; title: string }

describe('orders, products, tasks, reports', () => {
  let ctx: Awaited<ReturnType<typeof startApp>>;
  let ws: Awaited<ReturnType<typeof freshWorkspace>>;
  before(async () => {
    ctx = await startApp();
  });
  after(() => ctx.close());
  beforeEach(async () => {
    ws = await freshWorkspace(ctx.app);
  });

  test('products: 24 in 4 categories, with filters', async () => {
    const all = await ws.viewer('GET', '/api/products');
    assert.equal(all.status, 200);
    assert.equal(all.body.total, 24);
    assert.deepEqual(all.body.items[0], {
      id: 'prd_001', sku: 'OFF-001', name: 'Notebook A5', category: 'Office supplies', price: 450, stock: 5, active: true,
    });
    const categories = new Set(all.body.items.map((p: { category: string }) => p.category));
    assert.equal(categories.size, 4);
    assert.equal((await ws.viewer('GET', '/api/products?category=Furniture')).body.total, 6);
    assert.equal((await ws.viewer('GET', '/api/products?active=false')).body.total, 2);
    assert.equal((await ws.viewer('GET', '/api/products?active=true')).body.total, 22);
    assert.equal((await ws.viewer('GET', '/api/products?q=wireless')).body.total, 2);
    assert.equal((await ws.viewer('GET', '/api/products?q=SOF-00')).body.total, 6);
    assert.equal((await ctx.call('GET', '/api/products')).status, 401);
  });

  test('orders: 40 across all statuses, newest first, with filters', async () => {
    const all = await ws.viewer('GET', '/api/orders');
    assert.equal(all.body.total, 40);
    assert.equal(all.body.items[0].number, 'ORD-1040');
    assert.equal(all.body.items[39].number, 'ORD-1001');
    for (const status of ['draft', 'placed', 'paid', 'shipped', 'cancelled']) {
      const res = await ws.viewer('GET', `/api/orders?status=${status}`);
      assert.equal(res.body.total, 8, status);
      assert.ok(res.body.items.every((o: Order) => o.status === status));
    }
    assert.equal((await ws.viewer('GET', '/api/orders?customerId=cus_001')).body.total, 2);
    const limited = await ws.viewer('GET', '/api/orders?limit=5');
    assert.equal(limited.body.items.length, 5);
    assert.equal(limited.body.total, 40);
    assert.equal((await ws.viewer('GET', '/api/orders?q=ORD-1007')).body.total, 1);
    assert.equal((await ws.viewer('GET', '/api/orders?status=lost')).status, 422);
  });

  test('order detail has computed lines and totals and an ETag', async () => {
    const res = await ws.viewer('GET', '/api/orders/ord_001');
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('etag'), '"1"');
    assert.deepEqual(res.body, {
      id: 'ord_001', number: 'ORD-1001', customerId: 'cus_001', customerName: 'Avery Abbot', status: 'draft',
      lines: [{ productId: 'prd_001', productName: 'Notebook A5', sku: 'OFF-001', quantity: 1, unitPrice: 450, lineTotal: 450 }],
      subtotal: 450, discountPercent: 0, total: 450, dueDate: '2026-01-05', shipAfter: null, priority: 'normal',
      giftWrap: true, note: '', cancelReason: null, createdAt: '2025-12-01T09:00:00.000Z',
      updatedAt: '2025-12-01T09:00:00.000Z', version: 1,
    });
    assert.equal((await ws.viewer('GET', '/api/orders/ord_999')).status, 404);
  });

  test('create: the server sets prices and totals and the next order number', async () => {
    const res = await ws.manager('POST', '/api/orders', {
      json: {
        customerId: 'cus_002',
        lines: [{ productId: 'prd_001', quantity: 3, unitPrice: 1 }, { productId: 'prd_007', quantity: 1 }],
        dueDate: '2026-02-01', priority: 'high', giftWrap: true, discountPercent: 10, note: 'Ring the bell',
      },
    });
    assert.equal(res.status, 201);
    assert.equal(res.body.id, 'ord_041');
    assert.equal(res.body.number, 'ORD-1041');
    assert.equal(res.body.status, 'draft');
    assert.equal(res.body.customerName, 'Blake Birch');
    assert.equal(res.body.lines[0].unitPrice, 450);
    assert.equal(res.body.subtotal, 3 * 450 + 42900);
    assert.equal(res.body.total, Math.round((3 * 450 + 42900) * 0.9));
    assert.equal(res.headers.get('location'), '/api/orders/ord_041');
    const placed = await ws.manager('POST', '/api/orders', {
      json: { customerId: 'cus_002', lines: [{ productId: 'prd_002', quantity: 2 }], status: 'placed' },
    });
    assert.equal(placed.body.status, 'placed');
    assert.equal(placed.body.number, 'ORD-1042');
  });

  test('create: 422 for bad input, unknown customer and unknown product', async () => {
    const bad = await ws.manager('POST', '/api/orders', {
      json: { customerId: 'cus_002', lines: [{ productId: 'prd_001', quantity: 0 }], dueDate: 'tomorrow', discountPercent: 50 },
    });
    assert.equal(bad.status, 422);
    assert.deepEqual(Object.keys(bad.body.error.fields).sort(), ['discountPercent', 'dueDate', 'lines.0.quantity']);
    const noLines = await ws.manager('POST', '/api/orders', { json: { customerId: 'cus_002', lines: [] } });
    assert.equal(noLines.body.error.fields.lines, 'Add at least one line.');
    const noCustomer = await ws.manager('POST', '/api/orders', { json: { customerId: 'cus_999', lines: [{ productId: 'prd_001', quantity: 1 }] } });
    assert.equal(noCustomer.status, 422);
    assert.equal(noCustomer.body.error.fields.customerId, 'Customer not found.');
    const noProduct = await ws.manager('POST', '/api/orders', { json: { customerId: 'cus_002', lines: [{ productId: 'prd_999', quantity: 1 }] } });
    assert.equal(noProduct.body.error.fields['lines.0.productId'], 'Product not found.');
  });

  test('update recomputes totals, honours If-Match and refuses shipped orders', async () => {
    const res = await ws.manager('PUT', '/api/orders/ord_001', {
      json: { lines: [{ productId: 'prd_002', quantity: 2 }], discountPercent: 20, priority: 'low' },
      headers: { 'if-match': '"1"' },
    });
    assert.equal(res.status, 200);
    assert.equal(res.body.subtotal, 1798);
    assert.equal(res.body.total, 1438);
    assert.equal(res.body.priority, 'low');
    assert.equal(res.body.status, 'draft');
    assert.equal(res.body.version, 2);
    const stale = await ws.manager('PUT', '/api/orders/ord_001', { json: { note: 'x' }, headers: { 'if-match': '"1"' } });
    assert.equal(stale.status, 412);
    const shipped = await ws.manager('PUT', '/api/orders/ord_004', { json: { note: 'x' } });
    assert.equal(shipped.status, 409);
    assert.equal(shipped.body.error.code, 'order_locked');
  });

  test('status: legal moves work, illegal moves return 409', async () => {
    const placed = await ws.manager('POST', '/api/orders/ord_001/status', { json: { status: 'placed' } });
    assert.equal(placed.status, 200);
    assert.equal(placed.body.status, 'placed');
    assert.equal(placed.body.version, 2);
    const skip = await ws.manager('POST', '/api/orders/ord_001/status', { json: { status: 'shipped' } });
    assert.equal(skip.status, 409);
    assert.deepEqual(skip.body, { error: { code: 'illegal_status_transition', message: 'An order cannot move from placed to shipped.' } });
    assert.equal((await ws.manager('POST', '/api/orders/ord_001/status', { json: { status: 'paid' } })).body.status, 'paid');
    assert.equal((await ws.manager('POST', '/api/orders/ord_001/status', { json: { status: 'shipped' } })).body.status, 'shipped');
    assert.equal((await ws.manager('POST', '/api/orders/ord_001/status', { json: { status: 'cancelled' } })).status, 409);
    const cancelled = await ws.manager('POST', '/api/orders/ord_002/status', { json: { status: 'cancelled', reason: 'Ordered twice' } });
    assert.equal(cancelled.body.status, 'cancelled');
    assert.equal(cancelled.body.cancelReason, 'Ordered twice');
    assert.equal((await ws.manager('POST', '/api/orders/ord_002/status', { json: { status: 'placed' } })).status, 409);
    assert.equal((await ws.manager('POST', '/api/orders/ord_003/status', { json: { status: 'done' } })).status, 422);
  });

  test('roles: viewer cannot create, edit or move orders and tasks', async () => {
    assert.equal((await ws.viewer('POST', '/api/orders', { json: { customerId: 'cus_002', lines: [{ productId: 'prd_001', quantity: 1 }] } })).status, 403);
    assert.equal((await ws.viewer('PUT', '/api/orders/ord_001', { json: { note: 'x' } })).status, 403);
    assert.equal((await ws.viewer('POST', '/api/orders/ord_001/status', { json: { status: 'placed' } })).status, 403);
    assert.equal((await ws.viewer('POST', '/api/tasks', { json: { title: 'x' } })).status, 403);
    assert.equal((await ws.viewer('PUT', '/api/tasks/tsk_001', { json: { title: 'x' } })).status, 403);
    assert.equal((await ws.viewer('POST', '/api/tasks/reorder', { json: { id: 'tsk_001', column: 'done', position: 0 } })).status, 403);
  });

  test('invoice: HTML page and a real PDF', async () => {
    const html = await ws.viewer('GET', '/api/orders/ord_002/invoice');
    assert.equal(html.status, 200);
    assert.match(html.headers.get('content-type') ?? '', /^text\/html/);
    assert.match(html.text, /<h1>Invoice ORD-1002<\/h1>/);
    assert.match(html.text, /<title>Invoice ORD-1002 · Orderly<\/title>/);
    const pdf = await ws.viewer('GET', '/api/orders/ord_002/invoice.pdf');
    assert.equal(pdf.status, 200);
    assert.equal(pdf.headers.get('content-type'), 'application/pdf');
    assert.match(pdf.headers.get('content-disposition') ?? '', /^attachment; filename="invoice-ORD-1002\.pdf"/);
    assert.ok(pdf.text.startsWith('%PDF-1.4\n'));
    assert.ok(pdf.text.trimEnd().endsWith('%%EOF'));
    assert.ok(pdf.text.includes('(Invoice ORD-1002)'));
    // The xref table must point at the real object offsets.
    const xrefAt = Number(/startxref\n(\d+)\n/.exec(pdf.text)?.[1]);
    assert.equal(pdf.text.slice(xrefAt, xrefAt + 4), 'xref');
    const offsets = [...pdf.text.slice(xrefAt).matchAll(/^(\d{10}) 00000 n /gm)].map((m) => Number(m[1]));
    assert.equal(offsets.length, 6);
    offsets.forEach((offset, i) => assert.equal(pdf.text.slice(offset, offset + 7), `${i + 1} 0 obj`));
    assert.equal((await ctx.call('GET', '/api/orders/ord_002/invoice')).status, 401);
    assert.equal((await ws.viewer('GET', '/api/orders/ord_999/invoice.pdf')).status, 404);
  });

  test('invoice HTML escapes customer names', async () => {
    await ws.admin('PUT', '/api/customers/cus_001', { json: { name: '<script>alert(1)</script>' } });
    const html = await ws.viewer('GET', '/api/orders/ord_001/invoice');
    assert.ok(!html.text.includes('<script>'));
    assert.ok(html.text.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
  });

  test('tasks: 3 per column, add, edit and reorder', async () => {
    const list = await ws.viewer('GET', '/api/tasks');
    assert.equal(list.body.total, 9);
    assert.deepEqual(list.body.items.map((t: Task) => `${t.column}:${t.position}`), [
      'todo:0', 'todo:1', 'todo:2', 'doing:0', 'doing:1', 'doing:2', 'done:0', 'done:1', 'done:2',
    ]);
    assert.deepEqual(list.body.items[0], {
      id: 'tsk_001', title: 'Call new leads', column: 'todo', position: 0, assigneeId: 'usr_001', dueDate: '2026-01-14',
    });

    const added = await ws.manager('POST', '/api/tasks', { json: { title: 'Write tests', assigneeId: 'usr_002', dueDate: '2026-02-01' } });
    assert.equal(added.status, 201);
    assert.deepEqual(added.body, { id: 'tsk_010', title: 'Write tests', column: 'todo', position: 3, assigneeId: 'usr_002', dueDate: '2026-02-01' });
    assert.equal((await ws.manager('POST', '/api/tasks', { json: { title: ' ' } })).status, 422);
    assert.equal((await ws.manager('POST', '/api/tasks', { json: { title: 'x', assigneeId: 'usr_999' } })).status, 422);

    const edited = await ws.manager('PUT', '/api/tasks/tsk_010', { json: { title: 'Write more tests', assigneeId: null } });
    assert.equal(edited.body.title, 'Write more tests');
    assert.equal(edited.body.assigneeId, null);
    assert.equal(edited.body.dueDate, '2026-02-01');
    assert.equal((await ws.manager('PUT', '/api/tasks/tsk_999', { json: { title: 'x' } })).status, 404);

    // Move the first "todo" card to the top of "done".
    const moved = await ws.manager('POST', '/api/tasks/reorder', { json: { id: 'tsk_001', column: 'done', position: 0 } });
    assert.equal(moved.status, 200);
    const column = (name: string) => moved.body.items.filter((t: Task) => t.column === name).map((t: Task) => `${t.id}:${t.position}`);
    assert.deepEqual(column('todo'), ['tsk_002:0', 'tsk_003:1', 'tsk_010:2']);
    assert.deepEqual(column('done'), ['tsk_001:0', 'tsk_007:1', 'tsk_008:2', 'tsk_009:3']);
    // Reorder inside a column; a large position means "at the end".
    const within = await ws.manager('POST', '/api/tasks/reorder', { json: { id: 'tsk_001', column: 'done', position: 99 } });
    assert.deepEqual(
      within.body.items.filter((t: Task) => t.column === 'done').map((t: Task) => t.id),
      ['tsk_007', 'tsk_008', 'tsk_009', 'tsk_001'],
    );
    assert.equal((await ws.manager('POST', '/api/tasks/reorder', { json: { id: 'tsk_999', column: 'done', position: 0 } })).status, 404);
    assert.equal((await ws.manager('POST', '/api/tasks/reorder', { json: { id: 'tsk_001', column: 'later', position: -1 } })).status, 422);
  });

  test('sales report is slow on purpose and sums by category', async () => {
    const started = Date.now();
    const res = await ws.viewer('GET', '/api/reports/sales');
    assert.ok(Date.now() - started >= 15, 'waits for the configured delay');
    assert.equal(res.status, 200);
    assert.deepEqual(res.body.rows.map((r: { category: string }) => r.category), ['Office supplies', 'Furniture', 'Electronics', 'Software']);
    assert.equal(res.body.totals.orders, 24);
    assert.equal(res.body.totals.revenue, res.body.rows.reduce((sum: number, r: { revenue: number }) => sum + r.revenue, 0));
  });

  test('report status flips from running to ready, per session', async () => {
    const first = await ws.viewer('GET', '/api/reports/status');
    assert.equal(first.body.status, 'running');
    const otherSession = await ws.admin('GET', '/api/reports/status');
    assert.equal(otherSession.body.status, 'running');
    await new Promise((resolve) => setTimeout(resolve, 90));
    const later = await ws.viewer('GET', '/api/reports/status');
    assert.equal(later.body.status, 'ready');
    assert.equal(later.body.startedAt, first.body.startedAt);
    const restarted = await ws.viewer('GET', '/api/reports/status?restart=1');
    assert.equal(restarted.body.status, 'running');
  });

  test('widgets return fixed sample data and need sign-in', async () => {
    const rates = await ws.viewer('GET', '/api/widgets/rates');
    assert.equal(rates.body.base, 'USD');
    assert.equal(rates.body.rates.EUR, 0.92);
    const weather = await ws.viewer('GET', '/api/widgets/weather');
    assert.deepEqual(weather.body, { city: 'Northbridge', temperatureC: 18, condition: 'Cloudy', updatedAt: '2026-01-15T09:00:00.000Z' });
    assert.equal((await ctx.call('GET', '/api/widgets/rates')).status, 401);
  });
});
