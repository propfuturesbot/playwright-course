import { test as base } from '@playwright/test';
import { signIn } from '../../_shared/sign-in';
import { createWorkspace } from '../../_shared/workspace';
import type { WorkspaceUsers } from '../../_shared/workspace';

// The base every fixture module builds on: a fresh workspace
// per test, and a page that is already signed in as its admin.
export const test = base.extend<{ users: WorkspaceUsers }>({
  users: async ({ request }, use) => {
    await use(await createWorkspace(request));
  },
  page: async ({ page, users }, use) => {
    await signIn(page, users.admin);
    await use(page);
  },
});
