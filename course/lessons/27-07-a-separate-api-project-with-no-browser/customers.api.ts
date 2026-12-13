import { test, expect } from '@playwright/test';
import { createWorkspace } from '../_shared/workspace';

test('a manager lists customers', async ({ request }) => {
  const users = await createWorkspace(request);

  const response = await request.get('/api/customers', {
    headers: { Authorization: `Bearer ${users.manager.token}` },
  });

  await expect(response).toBeOK();
  expect((await response.json()).total).toBe(60);
});
