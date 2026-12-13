import { test as base } from '@playwright/test';
import { ApiClient } from './api-client';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

export { expect } from '@playwright/test';

type Fixtures = {
  api: ApiClient;
  evidenceOnFailure: void;
};

export const test = base.extend<Fixtures>({
  api: async ({ page, request }, use) => {
    const { admin } = await createWorkspace(request);
    await signIn(page, admin);
    await use(new ApiClient(request, admin.token));
  },

  // Runs for every test. Only a failed test gets the call log.
  evidenceOnFailure: [
    async ({ api }, use, testInfo) => {
      await use();
      if (testInfo.status !== testInfo.expectedStatus) {
        await testInfo.attach('api-calls.json', {
          body: JSON.stringify(api.calls, null, 2),
          contentType: 'application/json',
        });
      }
    },
    { auto: true },
  ],
});
