import fs from 'node:fs';
import path from 'node:path';
import { test as baseTest, request } from '@playwright/test';

export { expect } from '@playwright/test';

// One account per worker, logged in with one API request.
export const test = baseTest.extend<
  object,
  { workerStorageState: string }
>({
  storageState: ({ workerStorageState }, use) =>
    use(workerStorageState),

  workerStorageState: [
    async ({}, use) => {
      const id = test.info().parallelIndex;
      const fileName = path.resolve(
        test.info().project.outputDir,
        `.auth/api-${id}.json`,
      );
      if (fs.existsSync(fileName)) {
        await use(fileName);
        return;
      }

      // Its own cookie jar, with no saved state in it.
      const context = await request.newContext({
        storageState: undefined,
        baseURL: test.info().project.use.baseURL,
      });
      const workspace = await context.post('/api/test/workspaces');
      const { users } = await workspace.json();
      await context.post('/api/auth/login', {
        data: {
          email: users.manager.email,
          password: users.manager.password,
        },
      });
      await context.storageState({ path: fileName });
      await context.dispose();
      await use(fileName);
    },
    { scope: 'worker' },
  ],
});
