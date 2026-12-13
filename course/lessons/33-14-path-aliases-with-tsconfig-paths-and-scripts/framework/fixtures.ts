import { test as base } from '@playwright/test';
import { signIn } from '../../_shared/sign-in';
import { createWorkspace } from '../../_shared/workspace';
import type { WorkspaceUsers } from '../../_shared/workspace';
import { CustomersPage } from './customers-page';

type Framework = {
  users: WorkspaceUsers;
  customersPage: CustomersPage;
};

// The one place specs get their test, expect and objects.
export const test = base.extend<Framework>({
  users: async ({ request }, use) => {
    await use(await createWorkspace(request));
  },
  customersPage: async ({ page, users }, use) => {
    await signIn(page, users.admin);
    await use(new CustomersPage(page));
  },
});
export { expect } from '@playwright/test';
