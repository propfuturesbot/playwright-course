import { test as base } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';
import { OrderlyApi } from './api/orderly-api';

// Fixtures. Rule: build the objects, hand them over by name.
// Tests never construct them.
export const test = base.extend<{ api: OrderlyApi }>({
  api: async ({ page, request }, use) => {
    const users = await createWorkspace(request);
    await signIn(page, users.admin);
    await use(new OrderlyApi(request, users.admin.token));
  },
});
export { expect } from '@playwright/test';
