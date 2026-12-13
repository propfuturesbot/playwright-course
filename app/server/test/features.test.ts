import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import { after, before, describe, test } from 'node:test';
import { serve } from '@hono/node-server';
import WebSocket from 'ws';
import { createApp } from '../src/app.ts';
import { TOTP_DEMO_EMAIL, TOTP_DEMO_SECRET, loadConfig } from '../src/config.ts';
import { attachLiveFeed } from '../src/live.ts';
import { base32Decode, hotp, totp, verifyTotp } from '../src/totp.ts';
import { type Call, SEED_DATE, caller, freshWorkspace, startApp } from './helpers.ts';
import type { App } from '../src/http.ts';

describe('TOTP (RFC 6238)', () => {
  test('matches the RFC 6238 SHA-1 test vectors (last 6 digits)', () => {
    // RFC 6238 appendix B: secret "12345678901234567890" (ASCII), 8-digit values 94287082, 07081804, 14050471.
    const key = Buffer.from('12345678901234567890');
    assert.equal(hotp(key, Math.floor(59 / 30)), '287082');
    assert.equal(hotp(key, Math.floor(1111111109 / 30)), '081804');
    assert.equal(hotp(key, Math.floor(1111111111 / 30)), '050471');
  });

  test('base32 decoding and a one-step window', () => {
    assert.deepEqual(base32Decode('MZXW6YTBOI'), Buffer.from('foobar'));
    const now = Date.parse('2026-01-15T09:00:10Z');
    const code = totp(TOTP_DEMO_SECRET, now);
    assert.match(code, /^\d{6}$/);
    assert.ok(verifyTotp(TOTP_DEMO_SECRET, code, now + 30_000));
    assert.ok(!verifyTotp(TOTP_DEMO_SECRET, code, now + 90_000));
    assert.ok(!verifyTotp(TOTP_DEMO_SECRET, 'abcdef', now));
  });
});

describe('sign-in with a second factor', () => {
  let ctx: Awaited<ReturnType<typeof startApp>>;
  before(async () => { ctx = await startApp(); });
  after(() => ctx.close());

  const login = () => ctx.call('POST', '/api/auth/login', { json: { email: TOTP_DEMO_EMAIL, password: 'orderly123' } });

  test('the password alone gives a challenge, not a session', async () => {
    const res = await login();
    assert.equal(res.status, 202);
    assert.equal(res.body.secondFactor, 'totp');
    assert.equal(typeof res.body.challenge, 'string');
    assert.equal(res.headers.get('set-cookie'), null);
  });

  test('a wrong password is still 401 and other users are unchanged', async () => {
    assert.equal((await ctx.call('POST', '/api/auth/login', { json: { email: TOTP_DEMO_EMAIL, password: 'nope' } })).status, 401);
    const admin = await ctx.call('POST', '/api/auth/login', { json: { email: 'admin@orderly.test', password: 'orderly123' } });
    assert.equal(admin.status, 200);
    assert.ok(admin.body.token);
  });

  test('the current code signs in; the challenge is single-use', async () => {
    const { challenge } = (await login()).body;
    const res = await ctx.call('POST', '/api/auth/login/totp', { json: { challenge, code: totp(TOTP_DEMO_SECRET) } });
    assert.equal(res.status, 200);
    assert.equal(res.body.user.email, TOTP_DEMO_EMAIL);
    assert.equal(res.body.workspace.name, 'Demo Company');
    assert.match(res.headers.get('set-cookie') ?? '', /orderly_session=/);
    assert.equal((await ctx.call('GET', '/api/me', { token: res.body.token })).status, 200);
    const again = await ctx.call('POST', '/api/auth/login/totp', { json: { challenge, code: totp(TOTP_DEMO_SECRET) } });
    assert.equal(again.status, 401);
    assert.equal(again.body.error.code, 'challenge_expired');
  });

  test('a wrong code is 401, a malformed one 422, and five wrong codes end the challenge', async () => {
    const { challenge } = (await login()).body;
    const wrongCode = String((Number(totp(TOTP_DEMO_SECRET)) + 500000) % 1000000).padStart(6, '0');
    const bad = await ctx.call('POST', '/api/auth/login/totp', { json: { challenge, code: wrongCode } });
    assert.equal(bad.status, 401);
    assert.equal(bad.body.error.code, 'invalid_code');
    assert.equal((await ctx.call('POST', '/api/auth/login/totp', { json: { challenge, code: '12' } })).status, 422);
    for (let i = 0; i < 4; i++) await ctx.call('POST', '/api/auth/login/totp', { json: { challenge, code: wrongCode } });
    const late = await ctx.call('POST', '/api/auth/login/totp', { json: { challenge, code: totp(TOTP_DEMO_SECRET) } });
    assert.equal(late.body.error.code, 'challenge_expired');
  });
});

describe('GraphQL', () => {
  let ctx: Awaited<ReturnType<typeof startApp>>;
  let ws: Awaited<ReturnType<typeof freshWorkspace>>;
  const gql = (call: Call, query: string, variables?: Record<string, unknown>, operationName?: string) =>
    call('POST', '/api/graphql', { json: { query, variables, operationName } });
  before(async () => {
    ctx = await startApp();
    ws = await freshWorkspace(ctx.app);
  });
  after(() => ctx.close());

  test('queries customers with variables and nested orders', async () => {
    const res = await gql(
      ws.admin,
      'query Customers($q: String, $pageSize: Int) { customers(q: $q, pageSize: $pageSize) { total page pageSize items { id name orders { number } } } }',
      { pageSize: 5 },
      'Customers',
    );
    assert.equal(res.status, 200);
    assert.equal(res.body.errors, undefined);
    assert.equal(res.body.data.customers.total, 60);
    assert.equal(res.body.data.customers.items.length, 5);
    const rest = await ws.admin('GET', '/api/customers?pageSize=10');
    assert.equal(rest.body.items[0].name, res.body.data.customers.items[0].name);
    assert.ok(Array.isArray(res.body.data.customers.items[0].orders));
  });

  test('me, workspace, products and stats', async () => {
    const res = await gql(ws.viewer, '{ me { role } workspace { name } products { sku } stats { customers products } }');
    assert.equal(res.body.data.me.role, 'viewer');
    assert.equal(res.body.data.products.length, 24);
    assert.deepEqual(res.body.data.stats, { customers: 60, products: 24 });
  });

  test('a mutation changes the same data the REST API reads', async () => {
    const res = await gql(
      ws.manager,
      'mutation SetStatus($id: ID!, $status: CustomerStatus!) { updateCustomerStatus(id: $id, status: $status) { id status version } }',
      { id: 'cus_002', status: 'inactive' },
    );
    assert.equal(res.status, 200);
    assert.equal(res.body.data.updateCustomerStatus.status, 'inactive');
    assert.equal((await ws.admin('GET', '/api/customers/cus_002')).body.status, 'inactive');
  });

  test('an invalid query answers 200 with errors and no data', async () => {
    const res = await gql(ws.admin, '{ customers { items { nope } } }');
    assert.equal(res.status, 200);
    assert.equal(res.body.data, undefined);
    assert.match(res.body.errors[0].message, /Cannot query field "nope"/);
  });

  test('a resolver error answers 200 with errors and a code; viewers cannot mutate', async () => {
    const res = await gql(ws.viewer, 'mutation { updateCustomerStatus(id: "cus_001", status: lead) { id } }');
    assert.equal(res.status, 200);
    assert.equal(res.body.data, null);
    assert.equal(res.body.errors[0].extensions.code, 'FORBIDDEN');
  });

  test('no session is 401 and a body without a query is 400, both in the GraphQL error shape', async () => {
    const anonymous = await gql(caller(ctx.app), '{ me { id } }');
    assert.equal(anonymous.status, 401);
    assert.equal(anonymous.body.errors[0].extensions.code, 'UNAUTHENTICATED');
    const empty = await ws.admin('POST', '/api/graphql', { json: { nope: 1 } });
    assert.equal(empty.status, 400);
    assert.ok(empty.body.errors[0].message);
  });

  test('the schema is published as SDL and the endpoint is in the OpenAPI document', async () => {
    const sdl = await ctx.call('GET', '/api/graphql/schema');
    assert.match(sdl.text, /type Query/);
    const doc = await ctx.call('GET', '/api/openapi.json');
    assert.ok(doc.body.paths['/api/graphql'].post);
  });
});

describe('passkeys (WebAuthn) API', () => {
  let ctx: Awaited<ReturnType<typeof startApp>>;
  let ws: Awaited<ReturnType<typeof freshWorkspace>>;
  before(async () => {
    ctx = await startApp();
    ws = await freshWorkspace(ctx.app);
  });
  after(() => ctx.close());

  test('a new user has no passkeys; registration options name the user and the host', async () => {
    assert.deepEqual((await ws.admin('GET', '/api/passkeys')).body, { items: [], total: 0 });
    const res = await ws.admin('POST', '/api/passkeys/register/options', { headers: { host: 'localhost:4100' } });
    assert.equal(res.status, 200);
    assert.equal(typeof res.body.challengeId, 'string');
    assert.equal(res.body.options.rp.id, 'localhost');
    assert.equal(res.body.options.user.name, ws.users.admin.email);
    assert.equal(res.body.options.authenticatorSelection.residentKey, 'required');
  });

  test('registration needs a session, a live challenge and a real answer', async () => {
    assert.equal((await ctx.call('POST', '/api/passkeys/register/options')).status, 401);
    const stale = await ws.admin('POST', '/api/passkeys/register', { json: { challengeId: 'nope', response: {} } });
    assert.equal(stale.status, 422);
    const { challengeId } = (await ws.admin('POST', '/api/passkeys/register/options')).body;
    const fake = await ws.admin('POST', '/api/passkeys/register', { json: { challengeId, response: { id: 'x' } } });
    assert.equal(fake.status, 422);
    assert.equal(fake.body.error.code, 'passkey_invalid');
  });

  test('sign-in options need no session; an unknown passkey is refused', async () => {
    const options = await ctx.call('POST', '/api/auth/passkey/options');
    assert.equal(options.status, 200);
    assert.ok(options.body.options.challenge);
    const res = await ctx.call('POST', '/api/auth/passkey', {
      json: { challengeId: options.body.challengeId, response: { id: 'unknown', rawId: 'unknown', type: 'public-key', response: {} } },
    });
    assert.equal(res.status, 401);
    assert.equal(res.body.error.code, 'passkey_unknown');
    const reused = await ctx.call('POST', '/api/auth/passkey', { json: { challengeId: options.body.challengeId, response: {} } });
    assert.equal(reused.body.error.code, 'challenge_expired');
  });

  test('deleting a passkey that is not yours is 404', async () => {
    assert.equal((await ws.admin('DELETE', '/api/passkeys/nope')).status, 404);
  });
});

describe('live order feed (WebSocket)', () => {
  let server: Server;
  let app: App;
  let close: () => void;
  let port: number;
  before(async () => {
    const config = { ...loadConfig({ ORDERLY_DB: ':memory:', ORDERLY_SEED_DATE: SEED_DATE }), liveIntervalMs: 100 };
    const created = await createApp(config);
    app = created.app;
    server = serve({ fetch: app.fetch, port: 0, hostname: '127.0.0.1' }) as Server;
    await new Promise<void>((resolve) => server.once('listening', () => resolve()));
    const feed = attachLiveFeed(server, created.db, config);
    port = (server.address() as AddressInfo).port;
    close = () => {
      for (const client of feed.clients) client.terminate();
      feed.close();
      server.close();
      created.db.close();
    };
  });
  after(() => close());

  const connect = (headers: Record<string, string> = {}, query = '') =>
    new WebSocket(`ws://127.0.0.1:${port}/api/live/orders${query}`, { headers });

  test('refuses a connection without a session', async () => {
    const socket = connect();
    const status = await new Promise<number>((resolve) => socket.on('unexpected-response', (_req, res) => resolve(res.statusCode ?? 0)));
    assert.equal(status, 401);
  });

  test('after subscribe, sends a confirmation and then orders with new numbers', async () => {
    const login = await caller(app)('POST', '/api/auth/login', { json: { email: 'admin@orderly.test', password: 'orderly123' } });
    const socket = connect({ cookie: `orderly_session=${login.body.token}` });
    const messages: { type: string; order?: { number: string; customer: string; total: number } }[] = [];
    await new Promise<void>((resolve, reject) => {
      socket.on('open', () => socket.send(JSON.stringify({ type: 'subscribe', channel: 'orders' })));
      socket.on('message', (data) => {
        messages.push(JSON.parse((data as Buffer).toString('utf8')));
        if (messages.length === 3) resolve();
      });
      socket.on('error', reject);
    });
    socket.close();
    assert.equal(messages[0]?.type, 'subscribed');
    assert.equal(messages[1]?.type, 'order');
    assert.match(messages[1]?.order?.number ?? '', /^ORD-\d+$/);
    assert.notEqual(messages[1]?.order?.number, messages[2]?.order?.number);
    assert.ok((messages[1]?.order?.total ?? 0) > 0);
  });

  test('a bearer token works as ?token= and unknown messages get an error', async () => {
    const login = await caller(app)('POST', '/api/auth/login', { json: { email: 'viewer@orderly.test', password: 'orderly123' } });
    const socket = connect({}, `?token=${encodeURIComponent(login.body.token)}`);
    const reply = await new Promise<{ type: string }>((resolve, reject) => {
      socket.on('open', () => socket.send('{"type":"dance"}'));
      socket.on('message', (data) => resolve(JSON.parse((data as Buffer).toString('utf8'))));
      socket.on('error', reject);
    });
    socket.close();
    assert.equal(reply.type, 'error');
  });
});
