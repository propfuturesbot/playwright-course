import fs from 'node:fs';
import path from 'node:path';
import { test as baseTest } from '@playwright/test';
import { createWorkspace } from '../_shared/workspace';

export { expect } from '@playwright/test';

export const test = baseTest.extend<
  object,
  { workerStorageState: string }
>({
  // Every test of this worker uses the worker's own state.
  storageState: ({ workerStorageState }, use) =>
    use(workerStorageState),

  workerStorageState: [
    async ({ browser }, use) => {
      // Same number for a worker that restarts after a failure.
      const id = test.info().parallelIndex;
      const fileName = path.resolve(
        test.info().project.outputDir,
        `.auth/${id}.json`,
      );
      if (fs.existsSync(fileName)) {
        await use(fileName);
        return;
      }

      // A clean page: no state from anywhere else.
      const page = await browser.newPage({
        storageState: undefined,
        baseURL: test.info().project.use.baseURL,
      });
      // This worker's account: the admin of a fresh workspace.
      const { admin } = await createWorkspace(page.request);
      await page.goto('/login');
      await page.getByLabel('Email').fill(admin.email);
      await page.getByLabel('Password').fill(admin.password);
      await page.getByRole('button', { name: 'Sign in' }).click();
      await page.waitForURL('**/dashboard');

      await page.context().storageState({ path: fileName });
      await page.close();
      await use(fileName);
    },
    { scope: 'worker' },
  ],
});
