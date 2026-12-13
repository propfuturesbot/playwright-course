import { request } from '@playwright/test';
import { test, expect } from './role-fixtures';

const expected = [
  { role: 'admin', create: 201, remove: 200 },
  { role: 'manager', create: 201, remove: 403 },
  { role: 'viewer', create: 403, remove: 403 },
] as const;

for (const { role, create, remove } of expected) {
  test(`${role}: create ${create}, delete ${remove}`, async ({
    asRole,
  }) => {
    const api = await asRole(role);

    const created = await api.post('/api/customers', {
      data: { name: 'Robin Vale', email: `${role}@example.test` },
    });
    expect(created.status()).toBe(create);

    const deleted = await api.delete('/api/customers/cus_030');
    expect(deleted.status()).toBe(remove);
  });
}

test('the cookie way: log in once, reuse the state', async ({
  users,
  baseURL,
}) => {
  const login = await request.newContext({ baseURL });
  await login.post('/api/auth/login', {
    data: {
      email: users.viewer.email,
      password: users.viewer.password,
    },
  });
  const state = await login.storageState();
  await login.dispose();

  // A second context starts with the viewer's session cookie.
  const viewer = await request.newContext({
    baseURL,
    storageState: state,
  });
  const me = await viewer.get('/api/me');
  expect((await me.json()).user.role).toBe('viewer');
  await viewer.dispose();
});
