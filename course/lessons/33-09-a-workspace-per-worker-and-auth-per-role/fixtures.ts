import path from 'node:path';
import { test as base } from '@playwright/test';
import type { Page } from '@playwright/test';

export { expect } from '@playwright/test';

export type Role = 'admin' | 'manager' | 'viewer';
type User = {
  email: string;
  password: string;
  token: string;
};
export type Workspace = {
  workspace: { id: string; name: string };
  users: Record<Role, User>;
};

type WorkerFixtures = {
  workspace: Workspace;
  authFiles: Record<Role, string>;
};
type TestFixtures = {
  resetWorkspace: void;
  adminPage: Page;
  viewerPage: Page;
};

// Kept out of git by the repo's .gitignore.
const authDir = path.join(
  __dirname,
  '../../../playwright/.auth',
);

export const test = base.extend<TestFixtures, WorkerFixtures>({
  // One fresh, seeded workspace per worker.
  workspace: [
    async ({ playwright }, use, workerInfo) => {
      const api = await playwright.request.newContext({
        baseURL: workerInfo.project.use.baseURL,
      });
      const created = await api.post('/api/test/workspaces', {
        data: { name: `Worker ${workerInfo.parallelIndex}` },
      });
      const workspace = (await created.json()) as Workspace;
      await use(workspace);

      // Teardown: the workspace goes when the worker ends.
      await api.delete('/api/test/workspace', {
        headers: {
          Authorization: `Bearer ${workspace.users.admin.token}`,
        },
      });
      await api.dispose();
    },
    { scope: 'worker' },
  ],

  // One storage state file per role, written once per worker.
  authFiles: [
    async ({ playwright, workspace }, use, workerInfo) => {
      const files = {} as Record<Role, string>;
      for (const role of ['admin', 'manager', 'viewer'] as const) {
        const user = workspace.users[role];
        const api = await playwright.request.newContext({
          baseURL: workerInfo.project.use.baseURL,
        });
        await api.post('/api/auth/login', {
          data: { email: user.email, password: user.password },
        });
        files[role] = path.join(
          authDir,
          `worker-${workerInfo.parallelIndex}-${role}.json`,
        );
        await api.storageState({ path: files[role] });
        await api.dispose();
      }
      await use(files);
    },
    { scope: 'worker' },
  ],

  // Before every test: the worker's workspace back to the seed.
  resetWorkspace: [
    async ({ request, workspace }, use) => {
      await request.post('/api/test/reset', {
        headers: {
          Authorization: `Bearer ${workspace.users.admin.token}`,
        },
      });
      await use();
    },
    { auto: true },
  ],

  adminPage: async ({ browser, authFiles }, use) => {
    const context = await browser.newContext({
      storageState: authFiles.admin,
    });
    await use(await context.newPage());
    await context.close();
  },

  viewerPage: async ({ browser, authFiles }, use) => {
    const context = await browser.newContext({
      storageState: authFiles.viewer,
    });
    await use(await context.newPage());
    await context.close();
  },
});
