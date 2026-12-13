import { test as base, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import {
  createWorkspace,
  type WorkspaceUsers,
} from '../_shared/workspace';

type Fixtures = {
  users: WorkspaceUsers;
};

// Every test gets its own fresh, seeded workspace, and the
// page starts signed in as that workspace's manager.
export const test = base.extend<Fixtures>({
  users: async ({ request }, use) => {
    await use(await createWorkspace(request));
  },
  page: async ({ page, users }, use) => {
    await signIn(page, users.manager);
    await use(page);
  },
});

export { expect };
