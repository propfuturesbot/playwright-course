import { test as setup, expect } from '@playwright/test';
import { apiAuthFile } from './auth-files';

// One request. The response sets the session cookie in the
// request context, and its state is the same format a
// browser context loads.
setup('log in through the API', async ({ request }) => {
  const response = await request.post('/api/auth/login', {
    data: {
      email: 'admin@orderly.test',
      password: 'orderly123',
    },
  });
  await expect(response).toBeOK();

  await request.storageState({ path: apiAuthFile });
});
