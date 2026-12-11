import type { APIRequestContext } from '@playwright/test';

export type Role = 'admin' | 'manager' | 'viewer';

export type TestUser = {
  id: string;
  name: string;
  email: string;
  password: string;
  role: Role;
  token: string;
};

export type WorkspaceUsers = Record<Role, TestUser>;

// A fresh, seeded workspace that no other test can touch.
export async function createWorkspace(
  request: APIRequestContext,
): Promise<WorkspaceUsers> {
  const response = await request.post('/api/test/workspaces');
  if (!response.ok()) {
    throw new Error(`No workspace: HTTP ${response.status()}`);
  }
  const body = (await response.json()) as { users: WorkspaceUsers };
  return body.users;
}
