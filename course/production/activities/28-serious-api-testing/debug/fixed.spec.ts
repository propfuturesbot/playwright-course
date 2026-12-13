import { test, expect } from '@playwright/test';

// One user saves the same customer twice, each time with the
// version it holds. Both saves should be accepted.
test('two saves in a row, each with its version', async ({ request }) => {
  const workspace = await request.post('/api/test/workspaces');
  const { users } = await workspace.json();
  const auth = { Authorization: `Bearer ${users.admin.token}` };

  const read = await request.get('/api/customers/cus_002', { headers: auth });
  const etag = read.headers()['etag'];

  const first = await request.put('/api/customers/cus_002', {
    headers: { ...auth, 'If-Match': etag },
    data: { tier: 'gold' },
  });
  await expect(first).toBeOK();
  // The answer carries the new version: send that one next.
  const newEtag = first.headers()['etag'];

  const second = await request.put('/api/customers/cus_002', {
    headers: { ...auth, 'If-Match': newEtag },
    data: { tier: 'platinum' },
  });
  await expect(second).toBeOK();
  expect((await second.json()).tier).toBe('platinum');
});
