import { test as setup, expect } from '@playwright/test';
import { authFile } from './auth-files';

// One setup test per role, one state file each.
for (const role of ['admin', 'manager', 'viewer'] as const) {
  setup(`authenticate as ${role}`, async ({ request }) => {
    const response = await request.post('/api/auth/login', {
      data: {
        email: `${role}@orderly.test`,
        password: 'orderly123',
      },
    });
    await expect(response).toBeOK();
    await request.storageState({ path: authFile[role] });
  });
}
