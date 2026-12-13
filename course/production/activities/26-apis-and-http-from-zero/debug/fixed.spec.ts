import { test, expect } from '@playwright/test';

// Rule to prove: a viewer is signed in but may not create.
test('a viewer may not create a customer', async ({ request }) => {
  // A fresh workspace; each user comes with a ready token.
  const workspace = await request.post('/api/test/workspaces');
  const { users } = await workspace.json();

  const response = await request.post('/api/customers', {
    headers: { Authorization: `Bearer ${users.viewer.token}` },
    data: { name: 'Robin Vale', email: 'robin@example.test' },
  });

  expect(response.status()).toBe(403);
});
