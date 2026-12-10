import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, test } from 'node:test';
import { freshWorkspace, startApp } from './helpers.ts';

interface Customer {
  id: string; name: string; email: string; company: string; country: string; status: string; tier: string;
  createdAt: string; version: number;
}

describe('customers', () => {
  let ctx: Awaited<ReturnType<typeof startApp>>;
  let ws: Awaited<ReturnType<typeof freshWorkspace>>;
  before(async () => {
    ctx = await startApp();
  });
  after(() => ctx.close());
  beforeEach(async () => {
    ws = await freshWorkspace(ctx.app);
  });

  test('needs sign-in', async () => {
    assert.equal((await ctx.call('GET', '/api/customers')).status, 401);
    assert.equal((await ctx.call('GET', '/api/customers/export.csv')).status, 401);
  });

  test('default list: page 1, 10 per page, sorted by name, 60 in total', async () => {
    const res = await ws.viewer('GET', '/api/customers');
    assert.equal(res.status, 200);
    assert.equal(res.body.page, 1);
    assert.equal(res.body.pageSize, 10);
    assert.equal(res.body.total, 60);
    assert.equal(res.body.items.length, 10);
    const names = res.body.items.map((c: Customer) => c.name);
    assert.deepEqual(names, [...names].sort((a: string, b: string) => a.localeCompare(b)));
    assert.equal(names[0], 'Avery Abbot');
    assert.deepEqual(res.body.items[0], {
      id: 'cus_001', name: 'Avery Abbot', email: 'avery.abbot@example.test', phone: '+1 555 0100',
      company: 'Bluefern Supply', country: 'US', status: 'active', tier: 'standard',
      notes: 'Prefers email. Orders office supplies every quarter.', newsletter: true,
      createdAt: '2025-10-17T09:00:00.000Z', updatedAt: '2025-10-17T09:00:00.000Z', version: 1,
    });
  });

  test('pagination: page size 25, last page is partial, a page past the end is empty', async () => {
    const p3 = await ws.viewer('GET', '/api/customers?page=3&pageSize=25');
    assert.equal(p3.body.items.length, 10);
    assert.equal(p3.body.page, 3);
    assert.equal(p3.body.pageSize, 25);
    const p1 = await ws.viewer('GET', '/api/customers?page=1&pageSize=25');
    const p2 = await ws.viewer('GET', '/api/customers?page=2&pageSize=25');
    const ids = [...p1.body.items, ...p2.body.items, ...p3.body.items].map((c: Customer) => c.id);
    assert.equal(new Set(ids).size, 60);
    const far = await ws.viewer('GET', '/api/customers?page=99');
    assert.equal(far.status, 200);
    assert.deepEqual(far.body.items, []);
    assert.equal(far.body.total, 60);
  });

  test('bad query values return 422 with the field name', async () => {
    for (const [query, field] of [['pageSize=11', 'pageSize'], ['page=0', 'page'], ['sort=email', 'sort'], ['order=up', 'order'], ['status=gone', 'status']]) {
      const res = await ws.viewer('GET', `/api/customers?${query}`);
      assert.equal(res.status, 422, query);
      assert.ok(res.body.error.fields[field as string], query);
    }
  });

  test('sort by createdAt desc, company asc and status', async () => {
    const newest = await ws.viewer('GET', '/api/customers?sort=createdAt&order=desc');
    assert.equal(newest.body.items[0].id, 'cus_060');
    assert.equal(newest.body.items[9].id, 'cus_051');
    const oldest = await ws.viewer('GET', '/api/customers?sort=createdAt&order=asc');
    assert.equal(oldest.body.items[0].id, 'cus_001');
    const byCompany = await ws.viewer('GET', '/api/customers?sort=company&pageSize=50');
    const companies = byCompany.body.items.map((c: Customer) => c.company);
    assert.deepEqual(companies, [...companies].sort((a: string, b: string) => a.localeCompare(b)));
    const byStatus = await ws.viewer('GET', '/api/customers?sort=status&order=desc&pageSize=50');
    assert.equal(byStatus.body.items[0].status, 'lead');
  });

  test('filters: status, tier, country and search combine', async () => {
    const leads = await ws.viewer('GET', '/api/customers?status=lead&pageSize=50');
    assert.equal(leads.body.total, 12);
    assert.ok(leads.body.items.every((c: Customer) => c.status === 'lead'));
    const platinum = await ws.viewer('GET', '/api/customers?tier=platinum');
    assert.equal(platinum.body.total, 6);
    const germany = await ws.viewer('GET', '/api/customers?country=de&pageSize=50');
    assert.ok(germany.body.total > 0);
    assert.ok(germany.body.items.every((c: Customer) => c.country === 'DE'));
    const search = await ws.viewer('GET', '/api/customers?q=AVERY');
    assert.equal(search.body.total, 6);
    assert.ok(search.body.items.every((c: Customer) => c.name.startsWith('Avery')));
    const byCompany = await ws.viewer('GET', '/api/customers?q=bluefern');
    assert.equal(byCompany.body.total, 4);
    const byEmail = await ws.viewer('GET', '/api/customers?q=jonas.lowry@');
    assert.equal(byEmail.body.total, 1);
    const combined = await ws.viewer('GET', '/api/customers?q=avery&country=US');
    assert.equal(combined.body.total, 2);
    const empty = await ws.viewer('GET', '/api/customers?status=&tier=&q=');
    assert.equal(empty.body.total, 60);
    const none = await ws.viewer('GET', '/api/customers?q=zzzz');
    assert.deepEqual(none.body, { items: [], page: 1, pageSize: 10, total: 0 });
    const wildcard = await ws.viewer('GET', '/api/customers?q=%25');
    assert.equal(wildcard.body.total, 0, 'a percent sign is searched literally');
  });

  test('create returns 201, an ETag and a Location, and the new id continues the sequence', async () => {
    const res = await ws.manager('POST', '/api/customers', {
      json: { name: '  Quinn Marlow ', email: 'Quinn.Marlow@Example.test', company: 'Tidewater Goods', country: 'nl', tier: 'gold' },
    });
    assert.equal(res.status, 201);
    assert.equal(res.body.id, 'cus_061');
    assert.equal(res.body.name, 'Quinn Marlow');
    assert.equal(res.body.email, 'quinn.marlow@example.test');
    assert.equal(res.body.country, 'NL');
    assert.equal(res.body.status, 'active');
    assert.equal(res.body.tier, 'gold');
    assert.equal(res.body.version, 1);
    assert.equal(res.headers.get('etag'), '"1"');
    assert.equal(res.headers.get('location'), '/api/customers/cus_061');
    const got = await ws.viewer('GET', '/api/customers/cus_061');
    assert.deepEqual(got.body, res.body);
    assert.equal((await ws.viewer('GET', '/api/customers')).body.total, 61);
  });

  test('create: 422 with fields on bad input', async () => {
    const res = await ws.admin('POST', '/api/customers', {
      json: { name: '', email: 'not-an-email', status: 'vip', notes: 'x'.repeat(501), country: 'Germany' },
    });
    assert.equal(res.status, 422);
    assert.equal(res.body.error.code, 'validation_error');
    assert.deepEqual(res.body.error.fields, {
      name: 'Name is required.',
      email: 'Enter a valid email address.',
      status: 'Status must be active, inactive or lead.',
      notes: 'Notes must be at most 500 characters.',
      country: 'Country must be a two-letter code.',
    });
    const missing = await ws.admin('POST', '/api/customers', { json: {} });
    assert.deepEqual(missing.body.error.fields, { name: 'Name is required.', email: 'Email is required.' });
  });

  test('create: 409 on a duplicate email in the workspace, but another workspace may use it', async () => {
    const dup = await ws.admin('POST', '/api/customers', { json: { name: 'Copy', email: 'AVERY.ABBOT@example.test' } });
    assert.equal(dup.status, 409);
    assert.equal(dup.body.error.code, 'duplicate_email');
    assert.equal(dup.body.error.fields.email, 'A customer with this email already exists.');
    const other = await freshWorkspace(ctx.app);
    const first = await other.admin('POST', '/api/customers', { json: { name: 'New', email: 'new.person@example.test' } });
    assert.equal(first.status, 201);
    const second = await ws.admin('POST', '/api/customers', { json: { name: 'New', email: 'new.person@example.test' } });
    assert.equal(second.status, 201);
  });

  test('get: ETag from the version, 404 for an unknown id', async () => {
    const res = await ws.viewer('GET', '/api/customers/cus_002');
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('etag'), '"1"');
    const missing = await ws.viewer('GET', '/api/customers/cus_999');
    assert.equal(missing.status, 404);
    assert.deepEqual(missing.body, { error: { code: 'not_found', message: 'Customer not found.' } });
  });

  test('update changes only the sent fields and bumps the version', async () => {
    const res = await ws.manager('PUT', '/api/customers/cus_002', { json: { company: 'New Company', status: 'inactive' } });
    assert.equal(res.status, 200);
    assert.equal(res.body.company, 'New Company');
    assert.equal(res.body.status, 'inactive');
    assert.equal(res.body.name, 'Blake Birch');
    assert.equal(res.body.version, 2);
    assert.equal(res.headers.get('etag'), '"2"');
    assert.notEqual(res.body.updatedAt, res.body.createdAt);
  });

  test('update with If-Match: 412 when stale, 200 when current', async () => {
    const first = await ws.manager('PUT', '/api/customers/cus_003', { json: { notes: 'one' }, headers: { 'if-match': '"1"' } });
    assert.equal(first.status, 200);
    const stale = await ws.manager('PUT', '/api/customers/cus_003', { json: { notes: 'two' }, headers: { 'if-match': '"1"' } });
    assert.equal(stale.status, 412);
    assert.equal(stale.body.error.code, 'precondition_failed');
    assert.equal((await ws.viewer('GET', '/api/customers/cus_003')).body.notes, 'one');
    const current = await ws.manager('PUT', '/api/customers/cus_003', { json: { notes: 'two' }, headers: { 'if-match': '"2"' } });
    assert.equal(current.status, 200);
    assert.equal(current.body.version, 3);
    const star = await ws.manager('PUT', '/api/customers/cus_003', { json: { notes: 'three' }, headers: { 'if-match': '*' } });
    assert.equal(star.status, 200);
  });

  test('update: 422 on bad input, 409 on another customer\'s email, 404 for an unknown id', async () => {
    const bad = await ws.manager('PUT', '/api/customers/cus_002', { json: { email: 'nope', tier: 'diamond' } });
    assert.equal(bad.status, 422);
    assert.deepEqual(Object.keys(bad.body.error.fields).sort(), ['email', 'tier']);
    const dup = await ws.manager('PUT', '/api/customers/cus_002', { json: { email: 'avery.abbot@example.test' } });
    assert.equal(dup.status, 409);
    const same = await ws.manager('PUT', '/api/customers/cus_002', { json: { email: 'blake.birch@example.test' } });
    assert.equal(same.status, 200);
    assert.equal((await ws.manager('PUT', '/api/customers/cus_999', { json: { name: 'X' } })).status, 404);
  });

  test('delete: 409 while there are open orders, 200 otherwise, then 404', async () => {
    const blocked = await ws.admin('DELETE', '/api/customers/cus_001');
    assert.equal(blocked.status, 409);
    assert.equal(blocked.body.error.code, 'customer_has_orders');
    const noOrders = await ws.admin('DELETE', '/api/customers/cus_030');
    assert.equal(noOrders.status, 200);
    assert.deepEqual(noOrders.body, { ok: true });
    assert.equal((await ws.admin('GET', '/api/customers/cus_030')).status, 404);
    assert.equal((await ws.admin('DELETE', '/api/customers/cus_030')).status, 404);
    // cus_005 only has cancelled orders: it can go, and its orders go with it.
    const cancelledOnly = await ws.admin('DELETE', '/api/customers/cus_005');
    assert.equal(cancelledOnly.status, 200);
    assert.equal((await ws.admin('GET', '/api/orders?customerId=cus_005')).body.total, 0);
    assert.equal((await ws.admin('GET', '/api/customers')).body.total, 58);
  });

  test('roles: viewer reads only, manager cannot delete, admin can', async () => {
    const body = { name: 'Role Test', email: 'role.test@example.test' };
    for (const [method, path, json] of [
      ['POST', '/api/customers', body],
      ['PUT', '/api/customers/cus_002', { name: 'Nope' }],
      ['DELETE', '/api/customers/cus_030', undefined],
      ['POST', '/api/customers/bulk', { ids: ['cus_030'], action: 'activate' }],
    ] as const) {
      const res = await ws.viewer(method, path, { json });
      assert.equal(res.status, 403, `${method} ${path}`);
      assert.deepEqual(res.body, { error: { code: 'forbidden', message: 'Your role does not allow this action.' } });
    }
    assert.equal((await ws.viewer('GET', '/api/customers/cus_002')).body.name, 'Blake Birch');
    assert.equal((await ws.manager('POST', '/api/customers', { json: body })).status, 201);
    assert.equal((await ws.manager('DELETE', '/api/customers/cus_030')).status, 403);
    assert.equal((await ws.manager('POST', '/api/customers/bulk', { json: { ids: ['cus_030'], action: 'delete' } })).status, 403);
    assert.equal((await ws.admin('DELETE', '/api/customers/cus_030')).status, 200);
  });

  test('bulk: activate, deactivate and delete report what happened', async () => {
    const off = await ws.manager('POST', '/api/customers/bulk', { json: { ids: ['cus_001', 'cus_002', 'cus_404'], action: 'deactivate' } });
    assert.equal(off.status, 200);
    assert.deepEqual(off.body, { action: 'deactivate', affected: ['cus_001', 'cus_002'], skipped: [{ id: 'cus_404', reason: 'not_found' }] });
    assert.equal((await ws.viewer('GET', '/api/customers/cus_001')).body.status, 'inactive');
    const on = await ws.manager('POST', '/api/customers/bulk', { json: { ids: ['cus_001'], action: 'activate' } });
    assert.deepEqual(on.body.affected, ['cus_001']);
    assert.equal((await ws.viewer('GET', '/api/customers/cus_001')).body.version, 3);
    const del = await ws.admin('POST', '/api/customers/bulk', { json: { ids: ['cus_001', 'cus_031', 'cus_032'], action: 'delete' } });
    assert.deepEqual(del.body, { action: 'delete', affected: ['cus_031', 'cus_032'], skipped: [{ id: 'cus_001', reason: 'has_open_orders' }] });
    assert.equal((await ws.viewer('GET', '/api/customers')).body.total, 58);
    const bad = await ws.admin('POST', '/api/customers/bulk', { json: { ids: [], action: 'explode' } });
    assert.equal(bad.status, 422);
    assert.deepEqual(Object.keys(bad.body.error.fields).sort(), ['action', 'ids']);
  });

  test('CSV export honours filters and sort and downloads as a file', async () => {
    const res = await ws.viewer('GET', '/api/customers/export.csv?status=lead&sort=createdAt&order=desc');
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('content-type'), 'text/csv; charset=utf-8');
    assert.equal(res.headers.get('content-disposition'), 'attachment; filename="customers.csv"');
    const lines = res.text.trimEnd().split('\r\n');
    assert.equal(lines[0], 'id,name,email,phone,company,country,status,tier,createdAt');
    assert.equal(lines.length, 13);
    assert.equal(lines[1], 'cus_060,Jonas Lowry,jonas.lowry@example.test,+1 555 0159,Pinecrest Studio,FR,lead,platinum,2026-01-13T09:00:00.000Z');
    const all = await ws.viewer('GET', '/api/customers/export.csv');
    assert.equal(all.text.trimEnd().split('\r\n').length, 61);
  });

  test('CSV export quotes commas and quotes and defuses formulas', async () => {
    await ws.admin('POST', '/api/customers', { json: { name: 'Zed "Z", Jr', email: 'zed@example.test', company: '=SUM(A1:A9)' } });
    const res = await ws.viewer('GET', '/api/customers/export.csv?q=zed@');
    const row = res.text.trimEnd().split('\r\n')[1] ?? '';
    assert.ok(row.includes('"Zed ""Z"", Jr"'), row);
    assert.ok(row.includes(",'=SUM(A1:A9),"), row);
  });

  test('workspace isolation: another workspace cannot read or change my customers', async () => {
    const other = await freshWorkspace(ctx.app);
    await ws.admin('PUT', '/api/customers/cus_010', { json: { name: 'Only Mine' } });
    assert.equal((await other.admin('GET', '/api/customers/cus_010')).body.name, 'Jonas Jessop');
    assert.equal((await other.admin('GET', '/api/customers?q=Only%20Mine')).body.total, 0);
    const created = await ws.admin('POST', '/api/customers', { json: { name: 'Private', email: 'private@example.test' } });
    assert.equal((await other.admin('GET', `/api/customers/${created.body.id}`)).status, 404);
    assert.equal((await other.admin('PUT', `/api/customers/${created.body.id}`, { json: { name: 'Hacked' } })).status, 404);
    assert.equal((await other.admin('DELETE', `/api/customers/${created.body.id}`)).status, 404);
    const bulk = await other.admin('POST', '/api/customers/bulk', { json: { ids: [created.body.id], action: 'delete' } });
    assert.deepEqual(bulk.body.skipped, [{ id: created.body.id, reason: 'not_found' }]);
    assert.equal((await ws.admin('GET', `/api/customers/${created.body.id}`)).body.name, 'Private');
    assert.ok(!(await other.admin('GET', '/api/customers/export.csv')).text.includes('private@example.test'));
  });

  test('attachments: list, upload, download, remove, limits and roles', async () => {
    const seeded = await ws.viewer('GET', '/api/customers/cus_001/attachments');
    assert.equal(seeded.status, 200);
    assert.equal(seeded.body.total, 2);
    assert.deepEqual(seeded.body.items[0], {
      id: 'att_001', customerId: 'cus_001', fileName: 'welcome-letter.txt', size: 69, mimeType: 'text/plain',
      uploadedAt: '2026-01-14T09:00:00.000Z',
    });
    const download = await ws.viewer('GET', '/api/customers/cus_001/attachments/att_001/download');
    assert.equal(download.status, 200);
    assert.match(download.headers.get('content-disposition') ?? '', /^attachment; filename="welcome-letter\.txt"/);
    assert.match(download.text, /^Welcome to Orderly\./);

    const form = new FormData();
    form.append('files', new File(['hello world'], 'hello.txt', { type: 'text/plain' }));
    form.append('files', new File([new Uint8Array([1, 2, 3])], '../../evil name.bin'));
    const upload = await ws.manager('POST', '/api/customers/cus_002/attachments', { body: form });
    assert.equal(upload.status, 201);
    assert.deepEqual(upload.body.items.map((a: { id: string; fileName: string; size: number }) => [a.id, a.fileName, a.size]), [
      ['att_003', 'hello.txt', 11],
      ['att_004', 'evil name.bin', 3],
    ]);
    const back = await ws.viewer('GET', '/api/customers/cus_002/attachments/att_003/download');
    assert.equal(back.text, 'hello world');
    assert.equal(back.headers.get('content-type'), 'text/plain');
    assert.equal((await ws.viewer('GET', '/api/customers/cus_001/attachments/att_003/download')).status, 404, 'wrong customer');

    const viewerForm = new FormData();
    viewerForm.append('files', new File(['x'], 'x.txt'));
    assert.equal((await ws.viewer('POST', '/api/customers/cus_002/attachments', { body: viewerForm })).status, 403);
    assert.equal((await ws.viewer('DELETE', '/api/customers/cus_002/attachments/att_003')).status, 403);

    const big = new FormData();
    big.append('files', new File([new Uint8Array(2 * 1024 * 1024 + 1)], 'big.bin'));
    const tooBig = await ws.admin('POST', '/api/customers/cus_002/attachments', { body: big });
    assert.equal(tooBig.status, 413);
    assert.equal(tooBig.body.error.code, 'file_too_large');

    const many = new FormData();
    for (let i = 0; i < 6; i++) many.append('files', new File(['x'], `f${i}.txt`));
    const tooMany = await ws.admin('POST', '/api/customers/cus_002/attachments', { body: many });
    assert.equal(tooMany.status, 422);
    assert.equal(tooMany.body.error.code, 'too_many_files');

    const none = await ws.admin('POST', '/api/customers/cus_002/attachments', { body: new FormData() });
    assert.equal(none.status, 422);

    assert.equal((await ws.manager('DELETE', '/api/customers/cus_002/attachments/att_003')).status, 200);
    assert.equal((await ws.manager('DELETE', '/api/customers/cus_002/attachments/att_003')).status, 404);
    assert.equal((await ws.viewer('GET', '/api/customers/cus_002/attachments')).body.total, 1);
  });
});
