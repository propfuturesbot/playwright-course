import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, test } from 'node:test';
import { freshWorkspace, startApp } from './helpers.ts';

// The buggy build (src/build.ts): the same calls behave differently only when the request asks for it.
const BUGGY = { 'x-orderly-build': 'buggy' };

describe('buggy build switch', () => {
  let ctx: Awaited<ReturnType<typeof startApp>>;
  let ws: Awaited<ReturnType<typeof freshWorkspace>>;
  before(async () => {
    ctx = await startApp();
  });
  after(() => ctx.close());
  beforeEach(async () => {
    ws = await freshWorkspace(ctx.app);
  });

  const order = { customerId: 'cus_001', lines: [{ productId: 'prd_001', quantity: 3 }] };

  test('order totals: right on the normal build, wrong on the buggy one', async () => {
    const normal = await ws.manager('POST', '/api/orders', { json: order });
    assert.equal(normal.status, 201);
    assert.equal(normal.body.total, 1350);
    const buggy = await ws.manager('POST', '/api/orders', { json: order, headers: BUGGY });
    assert.equal(buggy.status, 201);
    assert.notEqual(buggy.body.total, 1350);
  });

  test('a viewer delete: refused on the normal build, allowed on the buggy one', async () => {
    const made = await ws.manager('POST', '/api/customers', { json: { name: 'No Orders', email: 'no.orders@example.test' } });
    assert.equal((await ws.viewer('DELETE', `/api/customers/${made.body.id}`)).status, 403);
    assert.equal((await ws.viewer('DELETE', `/api/customers/${made.body.id}`, { headers: BUGGY })).status, 200);
  });

  test('more planted differences show only with the switch', async () => {
    const list = (headers?: Record<string, string>) => ws.viewer('GET', '/api/customers', { headers });
    assert.equal((await list()).body.total, 60);
    assert.notEqual((await list(BUGGY)).body.total, 60);
    const email = (await list()).body.items[0].email as string;
    const search = (headers?: Record<string, string>) => ws.viewer('GET', `/api/customers?q=${encodeURIComponent(email)}`, { headers });
    assert.equal((await search()).body.items.length, 1);
    assert.notEqual((await search(BUGGY)).body.items.length, 1);
    const placed = (headers?: Record<string, string>) => ws.viewer('GET', '/api/orders?status=placed', { headers });
    const statuses = (await placed(BUGGY)).body.items.map((o: { status: string }) => o.status);
    assert.ok((await placed()).body.items.every((o: { status: string }) => o.status === 'placed'));
    assert.ok(statuses.some((s: string) => s !== 'placed'));
  });

  test('moving a task: lands where asked on the normal build, elsewhere on the buggy one', async () => {
    const move = (headers?: Record<string, string>) =>
      ws.manager('POST', '/api/tasks/reorder', { json: { id: 'tsk_001', column: 'done', position: 0 }, headers });
    const first = (items: { id: string; column: string }[]) => items.find((t) => t.column === 'done')?.id;
    assert.equal(first((await move()).body.items), 'tsk_001');
    assert.notEqual(first((await move(BUGGY)).body.items), 'tsk_001');
  });

  test('sales report: the same totals on both builds only when the switch is off', async () => {
    const sales = (headers?: Record<string, string>) => ws.viewer('GET', '/api/reports/sales', { headers });
    const normal = (await sales()).body.totals;
    const buggy = (await sales(BUGGY)).body.totals;
    assert.ok(normal.orders > 0);
    assert.notEqual(buggy.revenue, normal.revenue);
  });

  test('?build=buggy on a page load sets the cookie, ?build=normal clears it', async () => {
    const on = await ctx.app.request('/login?build=buggy');
    assert.match(on.headers.get('set-cookie') ?? '', /orderly_build=buggy/);
    const off = await ctx.app.request('/login?build=normal');
    assert.match(off.headers.get('set-cookie') ?? '', /orderly_build=;/);
  });
});
