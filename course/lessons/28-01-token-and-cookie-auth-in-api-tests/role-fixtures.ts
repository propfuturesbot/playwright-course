import { test as base } from '@playwright/test';
import type { APIRequestContext } from '@playwright/test';
import { createWorkspace } from '../_shared/workspace';
import type { Role, WorkspaceUsers } from '../_shared/workspace';

type RoleFixtures = {
  users: WorkspaceUsers;
  asRole: (role: Role) => Promise<APIRequestContext>;
};

export const test = base.extend<RoleFixtures>({
  users: async ({ request }, use) => {
    await use(await createWorkspace(request));
  },

  // One request context per role, each with its own token.
  asRole: async ({ users, baseURL, playwright }, use) => {
    const made: APIRequestContext[] = [];
    await use(async (role) => {
      const context = await playwright.request.newContext({
        baseURL,
        extraHTTPHeaders: {
          Authorization: `Bearer ${users[role].token}`,
        },
      });
      made.push(context);
      return context;
    });
    for (const context of made) await context.dispose();
  },
});

export { expect } from '@playwright/test';
