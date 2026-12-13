import { test as base } from '@playwright/test';
import { createWorkspace } from '../_shared/workspace';
import type { WorkspaceUsers } from '../_shared/workspace';

// Test data: a fresh workspace, removed after the test.
export const test = base.extend<{ workspace: WorkspaceUsers }>({
  workspace: async ({ request }, use) => {
    const users = await createWorkspace(request);
    await use(users);
    await request.delete('/api/test/workspace', {
      headers: { Authorization: `Bearer ${users.admin.token}` },
    });
  },
});
