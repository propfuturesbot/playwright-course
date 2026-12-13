import { test as base, expect } from '@playwright/test';
import type { TestUser } from '../_shared/workspace';

type Workspace = { name: string; admin: TestUser };

// Second generic: fixtures that live as long as the worker.
export const test = base.extend<{}, { workspace: Workspace }>({
  workspace: [async ({ playwright }, use, workerInfo) => {
    const api = await playwright.request.newContext({
      baseURL: 'http://localhost:4100',
    });
    const name = `Worker ${workerInfo.workerIndex} shop`;
    const created = await api.post('/api/test/workspaces', {
      data: { name },
    });
    const { users } = await created.json();

    await use({ name, admin: users.admin });

    // Once, when the worker shuts down.
    await api.delete('/api/test/workspace', {
      headers: { Authorization: `Bearer ${users.admin.token}` },
    });
    await api.dispose();
  }, { scope: 'worker' }],
});

export { expect };
