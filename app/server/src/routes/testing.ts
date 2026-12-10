import { createRoute } from '@hono/zod-openapi';
import { DEMO_WORKSPACE_ID, SEED_PASSWORD } from '../config.ts';
import { ApiError } from '../errors.ts';
import { type App, type Deps, errors, json, requireAuth, secured } from '../http.ts';
import { OkSchema, ResetResultSchema, TestWorkspaceCreateSchema, TestWorkspaceSchema } from '../schemas.ts';
import { createWorkspace, deleteWorkspace, generatedUsers, newWorkspaceId, reseedWorkspace } from '../seed.ts';
import { createSession } from './auth.ts';

const tags = ['Test support'];

/** Only registered when the test API is enabled (`ORDERLY_TEST_API` is not `0`). */
export function registerTesting(app: App, { db, config }: Deps): void {
  app.openapi(
    createRoute({
      method: 'post', path: '/api/test/workspaces', tags,
      summary: 'Create a fresh seeded workspace with three users (no sign-in)',
      description: 'Every user has the public seed password and a ready bearer token. The body is optional.',
      request: { body: { required: false, content: { 'application/json': { schema: TestWorkspaceCreateSchema } } } },
      responses: { 201: json(TestWorkspaceSchema, 'The workspace and its users'), ...errors(422) },
    }),
    async (c) => {
      const input = c.req.valid('json');
      const { id, suffix } = newWorkspaceId(db);
      const created = await createWorkspace(db, id, input.name || `Test Workspace ${suffix}`, generatedUsers(suffix), config.seedDate);
      const withToken = (role: 'admin' | 'manager' | 'viewer') => {
        const user = created.users.find((u) => u.role === role);
        if (!user) throw new Error('seed user missing');
        return {
          id: user.id, name: user.name, email: user.email, password: SEED_PASSWORD, role,
          token: createSession(db, id, user.id),
        };
      };
      return c.json({
        workspace: created.workspace,
        users: { admin: withToken('admin'), manager: withToken('manager'), viewer: withToken('viewer') },
      }, 201);
    },
  );

  app.openapi(
    createRoute({
      method: 'post', path: '/api/test/reset', tags, security: secured,
      summary: "Put the caller's workspace back to the exact seed",
      description: 'Any role may call it. Customers, products, orders, tasks, files and audit entries are rebuilt; users and sessions stay.',
      responses: { 200: json(ResetResultSchema, 'Reseeded'), ...errors(401) },
    }),
    (c) => {
      const auth = requireAuth(c);
      reseedWorkspace(db, auth.workspaceId, config.seedDate);
      return c.json({ ok: true as const, workspace: { id: auth.workspaceId, name: auth.workspaceName } }, 200);
    },
  );

  app.openapi(
    createRoute({
      method: 'delete', path: '/api/test/workspace', tags, security: secured,
      summary: "Delete the caller's workspace with its users and sessions",
      description: 'Any role may call it. The default "Demo Company" workspace cannot be deleted (409).',
      responses: { 200: json(OkSchema, 'Deleted'), ...errors(401, 409) },
    }),
    (c) => {
      const auth = requireAuth(c);
      if (auth.workspaceId === DEMO_WORKSPACE_ID) {
        throw new ApiError(409, 'default_workspace', 'The default workspace cannot be deleted. Use POST /api/test/reset instead.');
      }
      deleteWorkspace(db, auth.workspaceId);
      return c.json({ ok: true as const }, 200);
    },
  );
}
