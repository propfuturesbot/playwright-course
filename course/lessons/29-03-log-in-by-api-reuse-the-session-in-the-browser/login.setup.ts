import { test as setup, expect } from '@playwright/test';
import { authFile } from './auth-file';

setup('sign in once through the API', async ({ request }) => {
  const response = await request.post('/api/auth/login', {
    data: {
      email: 'manager@orderly.test',
      password: 'orderly123',
    },
  });
  await expect(response).toBeOK();

  // The cookie from the answer, saved for the browser.
  await request.storageState({ path: authFile });
});
