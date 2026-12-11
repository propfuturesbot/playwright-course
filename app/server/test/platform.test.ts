import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, before, describe, test } from 'node:test';
import { Validator } from '@seriousme/openapi-schema-validator';
import { type TestWorkspace, caller, freshWorkspace, startApp } from './helpers.ts';

describe('test endpoints', () => {
  let ctx: Awaited<ReturnType<typeof startApp>>;
  before(async () => {
    ctx = await startApp();
  });
  after(() => ctx.close());

  test('POST /api/test/workspaces needs no auth and returns three users with working tokens and passwords', async () => {
    const res = await ctx.call<TestWorkspace>('POST', '/api/test/workspaces');
    assert.equal(res.status, 201);
    assert.match(res.body.workspace.id, /^ws_[0-9a-f]{8}$/);
    assert.deepEqual(Object.keys(res.body.users), ['admin', 'manager', 'viewer']);
    for (const role of ['admin', 'manager', 'viewer'] as const) {
      const user = res.body.users[role];
      assert.equal(user.role, role);
      assert.equal(user.password, 'orderly123');
      assert.match(user.email, new RegExp(`^${role}\\.[0-9a-f]{8}@orderly\\.test$`));
      const me = await ctx.call('GET', '/api/me', { token: user.token });
      assert.equal(me.status, 200);
      assert.equal(me.body.user.role, role);
      assert.deepEqual(me.body.workspace, res.body.workspace);
      const login = await ctx.call('POST', '/api/auth/login', { json: { email: user.email, password: user.password } });
      assert.equal(login.status, 200);
    }
    const named = await ctx.call<TestWorkspace>('POST', '/api/test/workspaces', { json: { name: 'Lesson 12' } });
    assert.equal(named.body.workspace.name, 'Lesson 12');
  });

  test('a fresh workspace holds the exact seed counts', async () => {
    const ws = await freshWorkspace(ctx.app);
    assert.equal((await ws.admin('GET', '/api/customers')).body.total, 60);
    assert.equal((await ws.admin('GET', '/api/products')).body.total, 24);
    assert.equal((await ws.admin('GET', '/api/orders')).body.total, 40);
    assert.equal((await ws.admin('GET', '/api/tasks')).body.total, 9);
    assert.equal((await ws.admin('GET', '/api/users')).body.total, 3);
    assert.equal((await ws.admin('GET', '/api/customers/cus_001/attachments')).body.total, 2);
  });

  test('two fresh workspaces have identical data (deterministic seed)', async () => {
    const a = await freshWorkspace(ctx.app);
    const b = await freshWorkspace(ctx.app);
    for (const path of ['/api/customers?pageSize=50&sort=createdAt', '/api/products', '/api/orders', '/api/tasks']) {
      assert.deepEqual((await a.admin('GET', path)).body, (await b.admin('GET', path)).body, path);
    }
  });

  test('POST /api/test/reset puts the workspace back to the exact seed and keeps the session', async () => {
    const ws = await freshWorkspace(ctx.app);
    const snapshot = async () => ({
      customers: (await ws.admin('GET', '/api/customers?pageSize=50&sort=createdAt')).body,
      orders: (await ws.admin('GET', '/api/orders')).body,
      tasks: (await ws.admin('GET', '/api/tasks')).body,
      files: (await ws.admin('GET', '/api/customers/cus_001/attachments')).body,
    });
    const before = await snapshot();
    await ws.admin('POST', '/api/customers', { json: { name: 'Extra', email: 'extra@example.test' } });
    await ws.admin('PUT', '/api/customers/cus_001', { json: { name: 'Changed' } });
    await ws.admin('DELETE', '/api/customers/cus_040');
    await ws.admin('POST', '/api/orders/ord_001/status', { json: { status: 'placed' } });
    await ws.admin('POST', '/api/tasks/reorder', { json: { id: 'tsk_001', column: 'done', position: 0 } });
    await ws.admin('DELETE', '/api/customers/cus_001/attachments/att_001');
    assert.notDeepEqual(await snapshot(), before);

    const reset = await ws.viewer('POST', '/api/test/reset');
    assert.equal(reset.status, 200);
    assert.deepEqual(reset.body, { ok: true, workspace: ws.workspace });
    assert.deepEqual(await snapshot(), before);
    const next = await ws.admin('POST', '/api/customers', { json: { name: 'Extra', email: 'extra@example.test' } });
    assert.equal(next.body.id, 'cus_061', 'id sequences are reset too');
    assert.equal((await ctx.call('POST', '/api/test/reset')).status, 401);
  });

  test('reset does not touch other workspaces', async () => {
    const a = await freshWorkspace(ctx.app);
    const b = await freshWorkspace(ctx.app);
    await b.admin('PUT', '/api/customers/cus_001', { json: { name: 'Kept' } });
    await a.admin('POST', '/api/test/reset');
    assert.equal((await b.admin('GET', '/api/customers/cus_001')).body.name, 'Kept');
  });

  test('DELETE /api/test/workspace removes the workspace, its users and its sessions', async () => {
    const ws = await freshWorkspace(ctx.app);
    assert.equal((await ctx.call('DELETE', '/api/test/workspace')).status, 401);
    const res = await ws.admin('DELETE', '/api/test/workspace');
    assert.equal(res.status, 200);
    assert.equal((await ws.admin('GET', '/api/me')).status, 401);
    assert.equal((await ws.viewer('GET', '/api/me')).status, 401);
    const login = await ctx.call('POST', '/api/auth/login', { json: { email: ws.users.admin.email, password: 'orderly123' } });
    assert.equal(login.status, 401);
  });

  test('the default workspace cannot be deleted', async () => {
    const login = await ctx.call('POST', '/api/auth/login', { json: { email: 'admin@orderly.test', password: 'orderly123' } });
    const res = await ctx.call('DELETE', '/api/test/workspace', { token: login.body.token });
    assert.equal(res.status, 409);
    assert.equal(res.body.error.code, 'default_workspace');
  });

  test('audit: one entry per mutating call with user, method, path and status', async () => {
    const ws = await freshWorkspace(ctx.app);
    await ws.admin('GET', '/api/customers');
    await ws.manager('POST', '/api/customers', { json: { name: 'Audited', email: 'audited@example.test' } });
    await ws.viewer('DELETE', '/api/customers/cus_030');
    await ws.admin('PUT', '/api/customers/cus_999', { json: { name: 'x' } });
    await ws.admin('POST', '/api/customers', { json: {}, headers: { 'x-orderly-fail': '503' } });
    const audit = await ws.admin('GET', '/api/audit');
    assert.equal(audit.status, 200);
    assert.equal(audit.body.total, 4);
    const entries = audit.body.items.map((e: { userId: string; method: string; path: string; status: number }) =>
      [e.userId, e.method, e.path, e.status]);
    assert.deepEqual(entries, [
      ['usr_001', 'POST', '/api/customers', 503],
      ['usr_001', 'PUT', '/api/customers/cus_999', 404],
      ['usr_003', 'DELETE', '/api/customers/cus_030', 403],
      ['usr_002', 'POST', '/api/customers', 201],
    ]);
    assert.match(audit.body.items[0].at, /^\d{4}-\d{2}-\d{2}T/);
    assert.equal((await ws.manager('GET', '/api/audit')).status, 403);
  });
});

describe('delay and fault switches', () => {
  let ctx: Awaited<ReturnType<typeof startApp>>;
  before(async () => {
    ctx = await startApp();
  });
  after(() => ctx.close());

  test('x-orderly-fail makes the call fail with that status and skips the handler', async () => {
    const ws = await freshWorkspace(ctx.app);
    for (const status of [400, 404, 500, 503, 599]) {
      const res = await ws.admin('GET', '/api/customers', { headers: { 'x-orderly-fail': String(status) } });
      assert.equal(res.status, status);
      assert.equal(res.body.error.code, 'forced_failure');
    }
    const post = await ws.admin('POST', '/api/customers', {
      json: { name: 'Never', email: 'never@example.test' }, headers: { 'x-orderly-fail': '500' },
    });
    assert.equal(post.status, 500);
    assert.equal((await ws.admin('GET', '/api/customers?q=never@')).body.total, 0, 'nothing was created');
    const health = await ctx.call('GET', '/api/health', { headers: { 'x-orderly-fail': '418' } });
    assert.equal(health.status, 418);
  });

  test('x-orderly-fail ignores values outside 400 to 599', async () => {
    for (const value of ['200', '399', '600', 'abc', '', '50x']) {
      const res = await ctx.call('GET', '/api/health', { headers: { 'x-orderly-fail': value } });
      assert.equal(res.status, 200, value);
    }
  });

  test('x-orderly-delay delays the response', async () => {
    const started = Date.now();
    const res = await ctx.call('GET', '/api/health', { headers: { 'x-orderly-delay': '150' } });
    assert.equal(res.status, 200);
    assert.ok(Date.now() - started >= 140, `took ${Date.now() - started} ms`);
    const quick = Date.now();
    await ctx.call('GET', '/api/health', { headers: { 'x-orderly-delay': 'soon' } });
    assert.ok(Date.now() - quick < 100, 'a bad value is ignored');
  });

  test('delay and fail combine: wait first, then fail', async () => {
    const started = Date.now();
    const res = await ctx.call('GET', '/api/health', { headers: { 'x-orderly-delay': '100', 'x-orderly-fail': '502' } });
    assert.equal(res.status, 502);
    assert.ok(Date.now() - started >= 90);
  });

  test('the switches do not apply outside /api', async () => {
    const res = await ctx.call('GET', '/dashboard', { headers: { 'x-orderly-fail': '500' } });
    assert.notEqual(res.status, 500);
  });
});

describe('ORDERLY_TEST_API=0', () => {
  let ctx: Awaited<ReturnType<typeof startApp>>;
  before(async () => {
    ctx = await startApp({ testApi: false });
  });
  after(() => ctx.close());

  test('test endpoints are gone, switches are ignored, version says so', async () => {
    assert.equal((await ctx.call('POST', '/api/test/workspaces')).status, 404);
    const login = await ctx.call('POST', '/api/auth/login', { json: { email: 'admin@orderly.test', password: 'orderly123' } });
    const admin = caller(ctx.app, login.body.token as string);
    assert.equal((await admin('POST', '/api/test/reset')).status, 404);
    assert.equal((await admin('DELETE', '/api/test/workspace')).status, 404);
    assert.equal((await admin('GET', '/api/customers', { headers: { 'x-orderly-fail': '500' } })).status, 200);
    const started = Date.now();
    await admin('GET', '/api/health', { headers: { 'x-orderly-delay': '300' } });
    assert.ok(Date.now() - started < 250);
    assert.deepEqual((await ctx.call('GET', '/api/version')).body.features, { testApi: false, delaySwitch: false, failSwitch: false });
    const doc = (await ctx.call('GET', '/api/openapi.json')).body;
    assert.ok(!Object.keys(doc.paths).some((p) => p.startsWith('/api/test')));
  });

  test('config: ORDERLY_TEST_API=0 turns the test API off, anything else leaves it on', async () => {
    const { loadConfig } = await import('../src/config.ts');
    assert.equal(loadConfig({ ORDERLY_TEST_API: '0' }).testApi, false);
    assert.equal(loadConfig({ ORDERLY_TEST_API: '1' }).testApi, true);
    assert.equal(loadConfig({}).testApi, true);
    assert.equal(loadConfig({}).port, 4100);
    assert.equal(loadConfig({ PORT: '4200', ORDERLY_DB: ':memory:' }).port, 4200);
    assert.equal(loadConfig({ ORDERLY_DB: ':memory:' }).dbPath, ':memory:');
    assert.throws(() => loadConfig({ PORT: 'abc' }));
  });

  test('config: ORDERLY_WEB_DIST points the server at another built web app (absolute paths only)', async () => {
    const { loadConfig, APP_ROOT } = await import('../src/config.ts');
    assert.equal(loadConfig({}).webDist, path.join(APP_ROOT, 'web', 'dist'));
    assert.equal(loadConfig({ ORDERLY_WEB_DIST: '  ' }).webDist, path.join(APP_ROOT, 'web', 'dist'));
    const elsewhere = path.join(tmpdir(), 'orderly-scratch-dist');
    assert.equal(loadConfig({ ORDERLY_WEB_DIST: elsewhere }).webDist, elsewhere);
    assert.throws(() => loadConfig({ ORDERLY_WEB_DIST: 'relative/dist' }), /absolute/);
  });
});

describe('OpenAPI, errors and static files', () => {
  let ctx: Awaited<ReturnType<typeof startApp>>;
  let webDist: string;
  before(async () => {
    webDist = mkdtempSync(path.join(tmpdir(), 'orderly-web-'));
    mkdirSync(path.join(webDist, 'assets'));
    mkdirSync(path.join(webDist, 'frames'));
    writeFileSync(path.join(webDist, 'index.html'), '<!doctype html><title>SPA</title>');
    writeFileSync(path.join(webDist, 'assets', 'app-abc123.js'), 'console.log(1)');
    writeFileSync(path.join(webDist, 'frames', 'payment.html'), '<!doctype html><title>Frame</title>');
    ctx = await startApp({ webDist, webPublic: undefined });
  });
  after(() => {
    ctx.close();
    rmSync(webDist, { recursive: true, force: true });
  });

  test('openapi.json is generated from the routes and validates as OpenAPI 3.1', async () => {
    const res = await ctx.call('GET', '/api/openapi.json');
    assert.equal(res.status, 200);
    const doc = res.body;
    assert.equal(doc.openapi, '3.1.0');
    assert.equal(doc.info.title, 'Orderly API');
    const validator = new Validator();
    const result = await validator.validate(doc as Parameters<Validator['validate']>[0]);
    assert.deepEqual(result.errors ?? [], []);
    assert.equal(result.valid, true);
    assert.equal(validator.version, '3.1');

    const operations = Object.entries(doc.paths as Record<string, Record<string, unknown>>)
      .flatMap(([p, methods]) => Object.keys(methods).map((m) => `${m.toUpperCase()} ${p}`));
    for (const expected of [
      'GET /api/health', 'GET /api/version', 'POST /api/auth/signup', 'POST /api/auth/login', 'POST /api/auth/logout',
      'GET /api/me', 'GET /api/customers', 'POST /api/customers', 'GET /api/customers/{id}', 'PUT /api/customers/{id}',
      'DELETE /api/customers/{id}', 'POST /api/customers/bulk', 'GET /api/customers/export.csv',
      'GET /api/customers/{id}/attachments', 'POST /api/customers/{id}/attachments',
      'GET /api/customers/{id}/attachments/{attachmentId}/download', 'DELETE /api/customers/{id}/attachments/{attachmentId}',
      'GET /api/products', 'GET /api/orders', 'POST /api/orders', 'GET /api/orders/{id}', 'PUT /api/orders/{id}',
      'POST /api/orders/{id}/status', 'GET /api/orders/{id}/invoice', 'GET /api/orders/{id}/invoice.pdf',
      'GET /api/tasks', 'POST /api/tasks', 'PUT /api/tasks/{id}', 'POST /api/tasks/reorder',
      'GET /api/reports/sales', 'GET /api/reports/status', 'GET /api/widgets/rates', 'GET /api/widgets/weather',
      'GET /api/users', 'POST /api/test/workspaces', 'POST /api/test/reset', 'DELETE /api/test/workspace',
    ]) {
      assert.ok(operations.includes(expected), `missing ${expected}`);
    }
    assert.ok(doc.components.schemas.Customer);
    assert.ok(doc.components.schemas.Error);
    assert.deepEqual(Object.keys(doc.components.securitySchemes).sort(), ['bearerAuth', 'cookieAuth']);
  });

  test('the docs page is self-contained: no external URLs', async () => {
    const res = await ctx.call('GET', '/api/docs');
    assert.equal(res.status, 200);
    assert.match(res.headers.get('content-type') ?? '', /^text\/html/);
    assert.ok(res.text.includes('/api/openapi.json'));
    assert.ok(!/https?:\/\//.test(res.text), 'no absolute URLs');
    assert.ok(!/<(script|link|img)[^>]+(src|href)=/.test(res.text), 'no external assets');
    assert.match(res.headers.get('content-security-policy') ?? '', /default-src 'none'/);
  });

  test('errors are JSON with code and message, and never leak a stack', async () => {
    const unknown = await ctx.call('GET', '/api/nope');
    assert.equal(unknown.status, 404);
    assert.deepEqual(unknown.body, { error: { code: 'not_found', message: 'No such API endpoint.' } });
    const ws = await freshWorkspace(ctx.app);
    const malformed = await ws.admin('POST', '/api/customers', { body: '{"name":', headers: { 'content-type': 'application/json' } });
    assert.equal(malformed.status, 400);
    assert.equal(malformed.body.error.code, 'bad_request');
    const wrongType = await ws.admin('POST', '/api/customers', { body: 'name=x', headers: { 'content-type': 'text/plain' } });
    assert.equal(wrongType.status, 415);
    assert.equal(wrongType.body.error.code, 'unsupported_media_type');
    const huge = await ws.admin('POST', '/api/customers', { json: { name: 'x', email: 'big@example.test', notes: 'n'.repeat(200 * 1024) } });
    assert.equal(huge.status, 413);
    assert.equal(huge.body.error.code, 'payload_too_large');
    for (const res of [unknown, malformed, wrongType, huge]) assert.ok(!/\bat\s.+:\d+:\d+/.test(res.text));
  });

  test('an unexpected error becomes a plain 500 without details', async () => {
    const { createApp } = await import('../src/app.ts');
    const { loadConfig } = await import('../src/config.ts');
    const { app, db } = await createApp(loadConfig({ ORDERLY_DB: ':memory:' }));
    const login = await caller(app)('POST', '/api/auth/login', { json: { email: 'admin@orderly.test', password: 'orderly123' } });
    db.exec('DROP TABLE customers');
    const original = console.error;
    const logged: unknown[] = [];
    console.error = (...args: unknown[]) => void logged.push(args);
    try {
      const res = await caller(app, login.body.token as string)('GET', '/api/customers');
      assert.equal(res.status, 500);
      assert.deepEqual(res.body, { error: { code: 'internal_error', message: 'Internal server error.' } });
      assert.equal(logged.length, 1, 'the details go to the server log');
    } finally {
      console.error = original;
      db.close();
    }
  });

  test('security headers are set', async () => {
    const res = await ctx.call('GET', '/api/health');
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(res.headers.get('x-frame-options'), 'SAMEORIGIN');
    assert.equal(res.headers.get('cache-control'), 'no-store');
  });

  test('the built web app is served with SPA fallback', async () => {
    const root = await ctx.call('GET', '/');
    assert.equal(root.status, 200);
    assert.match(root.text, /<title>SPA<\/title>/);
    const route = await ctx.call('GET', '/customers/cus_001/edit');
    assert.equal(route.status, 200);
    assert.match(route.text, /<title>SPA<\/title>/);
    assert.equal(route.headers.get('cache-control'), 'no-cache');
    const asset = await ctx.call('GET', '/assets/app-abc123.js');
    assert.equal(asset.status, 200);
    assert.match(asset.headers.get('content-type') ?? '', /^text\/javascript/);
    assert.match(asset.headers.get('cache-control') ?? '', /immutable/);
    const frame = await ctx.call('GET', '/frames/payment.html');
    assert.match(frame.text, /<title>Frame<\/title>/);
    assert.equal((await ctx.call('GET', '/assets/missing.js')).status, 404);
    assert.equal((await ctx.call('GET', '/favicon.ico')).status, 404);
  });

  test('static serving cannot leave the web folder', async () => {
    writeFileSync(path.join(webDist, '..', 'orderly-secret.txt'), 'secret');
    try {
      for (const p of ['/..%2Forderly-secret.txt', '/%2e%2e/orderly-secret.txt', '/assets/..%2F..%2Forderly-secret.txt', '/..%5Corderly-secret.txt']) {
        const res = await ctx.call('GET', p);
        assert.ok(!res.text.includes('secret'), p);
        assert.equal(res.status, 404, p);
      }
    } finally {
      rmSync(path.join(webDist, '..', 'orderly-secret.txt'), { force: true });
    }
  });

  test('without a built web app, non-API routes say so and the API still works', async () => {
    const bare = await startApp({ webDist: path.join(webDist, 'does-not-exist'), webPublic: path.join(webDist, 'frames') });
    const res = await bare.call('GET', '/dashboard');
    assert.equal(res.status, 503);
    assert.match(res.text, /The web app is not built/);
    assert.equal((await bare.call('GET', '/api/health')).status, 200);
    const unbuilt = await bare.call('GET', '/payment.html');
    assert.equal(unbuilt.status, 200, 'files of the unbuilt static folder are served');
    assert.match(unbuilt.text, /<title>Frame<\/title>/);
    bare.close();
  });
});

describe('seed day', () => {
  interface SeedOrder { id: string; status: string; createdAt: string; dueDate: string }
  const addDays = (day: string, n: number) => new Date(Date.parse(`${day}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10);

  async function seeded(seedDate: string | undefined) {
    const ctx = await startApp({ seedDate });
    const ws = await freshWorkspace(ctx.app);
    const data = {
      customers: (await ws.admin('GET', '/api/customers?pageSize=50&sort=createdAt')).body.items as { id: string; createdAt: string }[],
      orders: (await ws.admin('GET', '/api/orders')).body.items as SeedOrder[],
      tasks: (await ws.admin('GET', '/api/tasks')).body.items as { id: string; dueDate: string }[],
      files: (await ws.admin('GET', '/api/customers/cus_001/attachments')).body.items as { uploadedAt: string }[],
    };
    ctx.close();
    return data;
  }

  test('a pinned seed day gives the same dates on every run', async () => {
    const a = await seeded('2026-01-15');
    const b = await seeded('2026-01-15');
    assert.deepEqual(a, b);
    assert.equal(a.customers[0]?.createdAt, '2025-10-17T09:00:00.000Z');
    assert.equal(a.orders[0]?.id, 'ord_040');
    assert.equal(a.orders[0]?.createdAt, '2026-01-15T09:00:00.000Z');
    assert.equal(a.orders.at(-1)?.createdAt, '2025-12-01T09:00:00.000Z');
    assert.equal(a.files[0]?.uploadedAt, '2026-01-14T09:00:00.000Z');
  });

  test('all dates are fixed offsets from the seed day, at 09:00 UTC', async () => {
    const day = '2026-03-20';
    const { customers, orders, tasks } = await seeded(day);
    const daysBack = (stamp: string) => Math.round((Date.parse(`${day}T09:00:00Z`) - Date.parse(stamp)) / 86400000);
    for (const row of [...customers, ...orders]) assert.match(row.createdAt, /T09:00:00\.000Z$/);
    const customerDays = customers.map((c) => daysBack(c.createdAt));
    assert.equal(customerDays[0], 90);
    assert.ok(customerDays.every((d) => d >= 2 && d <= 90));
    const orderDays = orders.map((o) => daysBack(o.createdAt));
    assert.ok(orderDays.every((d) => d >= 0 && d <= 45));
    assert.deepEqual(orderDays, [...orderDays].sort((x, y) => x - y), 'newest first is still ORD-1040 down to ORD-1001');

    const recentPaidOrShipped = orders.filter((o) => ['paid', 'shipped'].includes(o.status) && daysBack(o.createdAt) <= 5);
    assert.equal(recentPaidOrShipped.length, 8);
    assert.ok(recentPaidOrShipped.every((o) => o.createdAt.startsWith('2026-03')), 'they count as revenue this month');

    const due = new Set(orders.map((o) => o.dueDate));
    assert.deepEqual([...due].sort(), [-10, -3, -1, 0, 1, 3, 7, 14, 30].map((n) => addDays(day, n)).sort());
    assert.ok(orders.some((o) => o.dueDate === day && o.status !== 'cancelled'), 'something is due today');
    assert.deepEqual(tasks.map((t) => t.dueDate), [-1, 0, 2, 5, 1, 3, 7, -2, 10].map((n) => addDays(day, n)));
  });

  test('without a pinned day the seed day is today (UTC), also after a reset', async () => {
    const today = new Date().toISOString().slice(0, 10);
    const ctx = await startApp({ seedDate: undefined });
    const ws = await freshWorkspace(ctx.app);
    const check = async () => {
      const orders = (await ws.admin('GET', '/api/orders')).body.items as SeedOrder[];
      assert.ok([today, addDays(today, 1)].includes(orders[0]?.createdAt.slice(0, 10) ?? ''), 'newest order is from today');
      assert.ok(orders.some((o) => o.dueDate < today) && orders.some((o) => o.dueDate > today), 'overdue and upcoming orders');
    };
    await check();
    await ws.admin('POST', '/api/test/reset');
    await check();
    ctx.close();
  });

  test('ORDERLY_SEED_DATE is validated', async () => {
    const { loadConfig } = await import('../src/config.ts');
    assert.equal(loadConfig({ ORDERLY_SEED_DATE: '2026-01-15' }).seedDate, '2026-01-15');
    assert.equal(loadConfig({}).seedDate, undefined);
    assert.equal(loadConfig({ ORDERLY_SEED_DATE: '' }).seedDate, undefined);
    assert.throws(() => loadConfig({ ORDERLY_SEED_DATE: '15/01/2026' }));
    assert.throws(() => loadConfig({ ORDERLY_SEED_DATE: '2026-13-45' }));
  });
});
