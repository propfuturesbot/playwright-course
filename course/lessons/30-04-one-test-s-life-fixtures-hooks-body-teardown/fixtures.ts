import { test as base, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';
import type { WorkspaceUsers } from '../_shared/workspace';

type TestFixtures = {
  adminPage: Page;
  ordersPage: Page;
  salesReport: string;
};
type WorkerFixtures = { workspace: WorkspaceUsers };

export const test = base.extend<TestFixtures, WorkerFixtures>({
  // Worker scope: once per worker process.
  workspace: [async ({ playwright }, use) => {
    console.log('workspace: start');
    const api = await playwright.request.newContext({
      baseURL: 'http://localhost:4100',
    });
    const users = await createWorkspace(api);
    await use(users);
    console.log('workspace: end');
    await api.dispose();
  }, { scope: 'worker' }],

  // Test scope: once per test that asks for it.
  adminPage: async ({ page, workspace }, use) => {
    console.log('adminPage: start');
    await signIn(page, workspace.admin);
    await use(page);
    console.log('adminPage: end');
  },

  ordersPage: async ({ adminPage }, use) => {
    console.log('ordersPage: start');
    await adminPage.goto('/orders');
    await use(adminPage);
    console.log('ordersPage: end');
  },

  // No test asks for this one, so it never starts.
  salesReport: async ({}, use) => {
    console.log('salesReport: start');
    await use('sales');
    console.log('salesReport: end');
  },
});

export { expect };
