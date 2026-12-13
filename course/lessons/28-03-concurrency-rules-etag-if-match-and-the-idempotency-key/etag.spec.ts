import { test, expect } from '@playwright/test';
import { createWorkspace } from '../_shared/workspace';

test('a stale If-Match is refused with 412', async ({
  request,
}) => {
  const users = await createWorkspace(request);
  const auth = { Authorization: `Bearer ${users.admin.token}` };

  // Both "users" read version 1 of the same customer.
  const read = await request.get('/api/customers/cus_002', {
    headers: auth,
  });
  const etag = read.headers()['etag'];
  expect(etag).toBe('"1"');

  // The first save carries the version it read: accepted.
  const first = await request.put('/api/customers/cus_002', {
    headers: { ...auth, 'If-Match': etag },
    data: { tier: 'gold' },
  });
  await expect(first).toBeOK();
  expect(first.headers()['etag']).toBe('"2"');

  // The second save still says version 1: refused.
  const second = await request.put('/api/customers/cus_002', {
    headers: { ...auth, 'If-Match': etag },
    data: { tier: 'platinum' },
  });
  expect(second.status()).toBe(412);
  expect((await second.json()).error.code).toBe(
    'precondition_failed',
  );

  // Nothing was overwritten.
  const after = await request.get('/api/customers/cus_002', {
    headers: auth,
  });
  expect((await after.json()).tier).toBe('gold');
});
