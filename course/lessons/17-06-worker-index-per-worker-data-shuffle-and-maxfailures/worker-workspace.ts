import { test as base } from '@playwright/test';
import type { WorkspaceUsers } from '../_shared/workspace';

type WorkerFixtures = { workerUsers: WorkspaceUsers };

// One workspace per worker slot, named after parallelIndex.
export const test = base.extend<object, WorkerFixtures>({
  workerUsers: [
    async ({ playwright }, use, workerInfo) => {
      const name = `Worker ${workerInfo.parallelIndex}`;
      console.log(
        `${name}: workerIndex ${workerInfo.workerIndex}`,
      );
      const api = await playwright.request.newContext({
        baseURL: 'http://localhost:4100',
      });
      const response = await api.post('/api/test/workspaces', {
        data: { name },
      });
      const body = await response.json();
      await use(body.users);

      // Delete it when the worker shuts down.
      await api.delete('/api/test/workspace', {
        headers: {
          Authorization: `Bearer ${body.users.admin.token}`,
        },
      });
      await api.dispose();
    },
    { scope: 'worker' },
  ],
});

export { expect } from '@playwright/test';
