import { test as base } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';
import type { TestUser } from '../_shared/workspace';

type WorkerFixtures = { admin: TestUser };
type TestFixtures = { seeded: void };

export const test = base.extend<TestFixtures, WorkerFixtures>({
  // One workspace per worker: no other worker can touch it.
  admin: [
    async ({ playwright }, use) => {
      const request = await playwright.request.newContext({
        baseURL: 'http://localhost:4100',
      });
      const users = await createWorkspace(request);
      await request.dispose();
      await use(users.admin);
    },
    { scope: 'worker' },
  ],
  // Before every test: back to the exact seed, then sign in.
  seeded: [
    async ({ admin, page }, use) => {
      const response = await page.request.post('/api/test/reset', {
        headers: { Authorization: `Bearer ${admin.token}` },
      });
      if (!response.ok()) {
        throw new Error(`Reset failed: HTTP ${response.status()}`);
      }
      await signIn(page, admin);
      await use();
    },
    { auto: true },
  ],
});

export { expect } from '@playwright/test';
