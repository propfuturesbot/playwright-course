import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
import { type Call, freshWorkspace, startApp } from './helpers.ts';

describe('auth', () => {
  let ctx: Awaited<ReturnType<typeof startApp>>;
  let call: Call;
  before(async () => {
    ctx = await startApp();
    call = ctx.call;
  });
  after(() => ctx.close());

  test('health and version need no sign-in', async () => {
    const health = await call('GET', '/api/health');
    assert.equal(health.status, 200);
    assert.deepEqual(health.body, { status: 'ok', version: '0.1.0' });
    const version = await call('GET', '/api/version');
    assert.equal(version.status, 200);
    assert.deepEqual(version.body.features, { testApi: true, delaySwitch: true, failSwitch: true });
  });

  test('login with the demo admin sets an HttpOnly SameSite=Lax cookie and returns a token', async () => {
    const res = await call('POST', '/api/auth/login', { json: { email: 'admin@orderly.test', password: 'orderly123' } });
    assert.equal(res.status, 200);
    assert.equal(res.body.user.email, 'admin@orderly.test');
    assert.equal(res.body.user.role, 'admin');
    assert.equal(res.body.user.passwordHash, undefined);
    assert.deepEqual(res.body.workspace, { id: 'ws_demo', name: 'Demo Company' });
    assert.equal(typeof res.body.token, 'string');
    const cookie = res.headers.get('set-cookie') ?? '';
    assert.match(cookie, /^orderly_session=[\w-]+;/);
    assert.match(cookie, /HttpOnly/);
    assert.match(cookie, /SameSite=Lax/);
    assert.match(cookie, /Path=\//);
  });

  test('the cookie and the bearer token both authenticate', async () => {
    const login = await call('POST', '/api/auth/login', { json: { email: 'manager@orderly.test', password: 'orderly123' } });
    const cookie = (login.headers.get('set-cookie') ?? '').split(';')[0] ?? '';
    const viaCookie = await call('GET', '/api/me', { headers: { cookie } });
    assert.equal(viaCookie.status, 200);
    assert.equal(viaCookie.body.user.role, 'manager');
    const viaBearer = await call('GET', '/api/me', { token: login.body.token });
    assert.equal(viaBearer.status, 200);
    assert.deepEqual(viaBearer.body, viaCookie.body);
  });

  test('email is not case sensitive', async () => {
    const res = await call('POST', '/api/auth/login', { json: { email: ' Admin@Orderly.Test ', password: 'orderly123' } });
    assert.equal(res.status, 200);
  });

  test('wrong password and unknown email both return 401 with the same body', async () => {
    const wrong = await call('POST', '/api/auth/login', { json: { email: 'admin@orderly.test', password: 'nope' } });
    const unknown = await call('POST', '/api/auth/login', { json: { email: 'nobody@orderly.test', password: 'orderly123' } });
    assert.equal(wrong.status, 401);
    assert.equal(unknown.status, 401);
    assert.deepEqual(wrong.body, { error: { code: 'invalid_credentials', message: 'Wrong email or password.' } });
    assert.deepEqual(unknown.body, wrong.body);
    assert.equal(wrong.headers.get('set-cookie'), null);
  });

  test('a locked user gets 423, but only with the right password', async () => {
    const locked = await call('POST', '/api/auth/login', { json: { email: 'locked@orderly.test', password: 'orderly123' } });
    assert.equal(locked.status, 423);
    assert.equal(locked.body.error.code, 'account_locked');
    const wrong = await call('POST', '/api/auth/login', { json: { email: 'locked@orderly.test', password: 'nope' } });
    assert.equal(wrong.status, 401);
  });

  test('login validates its body with 422 and field messages', async () => {
    const res = await call('POST', '/api/auth/login', { json: { email: '' } });
    assert.equal(res.status, 422);
    assert.equal(res.body.error.code, 'validation_error');
    assert.deepEqual(res.body.error.fields, { email: 'Email is required.', password: 'Password is required.' });
  });

  test('me returns 401 without a session and with a bad token', async () => {
    assert.equal((await call('GET', '/api/me')).status, 401);
    const bad = await call('GET', '/api/me', { token: 'not-a-token' });
    assert.equal(bad.status, 401);
    assert.deepEqual(bad.body, { error: { code: 'unauthorized', message: 'Sign in to continue.' } });
  });

  test('logout ends the session and clears the cookie', async () => {
    const login = await call('POST', '/api/auth/login', { json: { email: 'viewer@orderly.test', password: 'orderly123' } });
    const token = login.body.token as string;
    const out = await call('POST', '/api/auth/logout', { token });
    assert.equal(out.status, 200);
    assert.match(out.headers.get('set-cookie') ?? '', /orderly_session=;/);
    assert.equal((await call('GET', '/api/me', { token })).status, 401);
    assert.equal((await call('POST', '/api/auth/logout')).status, 200);
  });

  test('signup creates a seeded workspace with the caller as admin', async () => {
    const res = await call('POST', '/api/auth/signup', {
      json: { name: 'Sam Tester', email: 'Sam.Tester@example.test', password: 'long-enough-1', workspaceName: 'Signup Co' },
    });
    assert.equal(res.status, 201);
    assert.equal(res.body.user.email, 'sam.tester@example.test');
    assert.equal(res.body.user.role, 'admin');
    assert.equal(res.body.workspace.name, 'Signup Co');
    assert.match(res.headers.get('set-cookie') ?? '', /orderly_session=/);
    const token = res.body.token as string;
    const customers = await call('GET', '/api/customers', { token });
    assert.equal(customers.body.total, 60);
    const users = await call('GET', '/api/users', { token });
    assert.deepEqual(users.body.items.map((u: { role: string }) => u.role), ['admin', 'manager', 'viewer']);
    const again = await call('POST', '/api/auth/login', { json: { email: 'sam.tester@example.test', password: 'long-enough-1' } });
    assert.equal(again.status, 200);
  });

  test('signup rejects a used email with 409 and bad input with 422', async () => {
    const dup = await call('POST', '/api/auth/signup', {
      json: { name: 'Someone', email: 'admin@orderly.test', password: 'long-enough-1', workspaceName: 'Dup' },
    });
    assert.equal(dup.status, 409);
    assert.equal(dup.body.error.code, 'duplicate_email');
    assert.ok(dup.body.error.fields.email);
    const bad = await call('POST', '/api/auth/signup', { json: { name: '', email: 'nope', password: 'short', workspaceName: '' } });
    assert.equal(bad.status, 422);
    assert.deepEqual(Object.keys(bad.body.error.fields).sort(), ['email', 'name', 'password', 'workspaceName']);
  });

  test('passwords are stored as scrypt hashes and tokens as SHA-256 hashes', async () => {
    const { createApp } = await import('../src/app.ts');
    const { loadConfig } = await import('../src/config.ts');
    const { app, db } = await createApp(loadConfig({ ORDERLY_DB: ':memory:' }));
    const login = await app.request('/api/auth/login', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'admin@orderly.test', password: 'orderly123' }),
    });
    const { token } = (await login.json()) as { token: string };
    const users = db.prepare('SELECT password_hash FROM users').all() as { password_hash: string }[];
    assert.ok(users.length >= 4);
    for (const u of users) {
      assert.match(u.password_hash, /^scrypt\$16384\$8\$1\$/);
      assert.ok(!u.password_hash.includes('orderly123'));
    }
    const sessions = db.prepare('SELECT token_hash FROM sessions').all() as { token_hash: string }[];
    assert.equal(sessions.length, 1);
    assert.match(sessions[0]?.token_hash ?? '', /^[0-9a-f]{64}$/);
    assert.notEqual(sessions[0]?.token_hash, token);
    db.close();
  });

  test('users list: admin and manager yes, viewer 403', async () => {
    const ws = await freshWorkspace(ctx.app);
    assert.equal((await ws.admin('GET', '/api/users')).status, 200);
    const asManager = await ws.manager('GET', '/api/users');
    assert.equal(asManager.status, 200);
    assert.equal(asManager.body.total, 3);
    assert.deepEqual(Object.keys(asManager.body.items[0]).sort(), ['email', 'id', 'locked', 'name', 'role']);
    const asViewer = await ws.viewer('GET', '/api/users');
    assert.equal(asViewer.status, 403);
    assert.equal(asViewer.body.error.code, 'forbidden');
  });
});
