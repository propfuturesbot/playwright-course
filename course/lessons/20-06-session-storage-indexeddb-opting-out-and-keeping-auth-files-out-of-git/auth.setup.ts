import path from 'node:path';
import { test as setup, expect } from '@playwright/test';

const authFile = path.join(
  __dirname,
  '../../../playwright/.auth/user.json',
);

setup('authenticate', async ({ request }) => {
  const response = await request.post('/api/auth/login', {
    data: { email: 'admin@orderly.test', password: 'orderly123' },
  });
  await expect(response).toBeOK();
  await request.storageState({ path: authFile });
});
