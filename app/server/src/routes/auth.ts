import { createRoute } from '@hono/zod-openapi';
import type { Context } from 'hono';
import { deleteCookie, setCookie } from 'hono/cookie';
import { SESSION_COOKIE, SESSION_TTL_MS } from '../config.ts';
import { type Db, get, run } from '../db.ts';
import { ApiError } from '../errors.ts';
import { type App, type AppEnv, type Auth, type Deps, type Role, body, errors, json, requireAuth, secured } from '../http.ts';
import { AuthResultSchema, LoginSchema, MeSchema, OkSchema, SignupSchema } from '../schemas.ts';
import { createWorkspace, generatedUsers, newWorkspaceId } from '../seed.ts';
import { hashPassword, hashToken, newToken, verifyPassword } from '../security.ts';

interface UserRow {
  workspace_id: string; id: string; name: string; email: string; password_hash: string; role: Role; locked: number;
}

/** Stores a session and returns its token. The same token works as the cookie value and as a bearer token. */
export function createSession(db: Db, workspaceId: string, userId: string): string {
  const token = newToken();
  const now = Date.now();
  run(
    db, 'INSERT INTO sessions (token_hash, workspace_id, user_id, created_at, expires_at) VALUES (?, ?, ?, ?, ?)',
    hashToken(token), workspaceId, userId, new Date(now).toISOString(), new Date(now + SESSION_TTL_MS).toISOString(),
  );
  return token;
}

/** Finds the session for a token. Expired sessions are removed. */
export function findAuth(db: Db, token: string): Auth | null {
  const tokenHash = hashToken(token);
  const row = get<{
    workspace_id: string; workspace_name: string; expires_at: string;
    id: string; name: string; email: string; role: Role; locked: number;
  }>(
    db,
    `SELECT s.workspace_id, s.expires_at, w.name AS workspace_name, u.id, u.name, u.email, u.role, u.locked
     FROM sessions s
     JOIN users u ON u.workspace_id = s.workspace_id AND u.id = s.user_id
     JOIN workspaces w ON w.id = s.workspace_id
     WHERE s.token_hash = ?`,
    tokenHash,
  );
  if (!row) return null;
  if (Date.parse(row.expires_at) <= Date.now() || row.locked === 1) {
    run(db, 'DELETE FROM sessions WHERE token_hash = ?', tokenHash);
    return null;
  }
  return {
    workspaceId: row.workspace_id,
    workspaceName: row.workspace_name,
    tokenHash,
    user: { id: row.id, name: row.name, email: row.email, role: row.role, locked: false },
  };
}

function signIn(c: Context<AppEnv>, db: Db, workspaceId: string, userId: string) {
  const token = createSession(db, workspaceId, userId);
  const auth = findAuth(db, token);
  if (!auth) throw new Error('session was not stored');
  c.set('auth', auth);
  setCookie(c, SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'Lax',
    path: '/',
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
    secure: new URL(c.req.url).protocol === 'https:',
  });
  return { user: auth.user, workspace: { id: auth.workspaceId, name: auth.workspaceName }, token };
}

// Verified when the email is unknown, so both cases take about the same time.
let dummyHash: Promise<string> | undefined;

const tags = ['Auth'];

export function registerAuth(app: App, { db, config }: Deps): void {
  app.openapi(
    createRoute({
      method: 'post', path: '/api/auth/signup', tags,
      summary: 'Create a seeded workspace and its admin',
      description: 'Signs the new admin in. The workspace also gets a manager and a viewer, like every seeded workspace.',
      request: { body: body(SignupSchema) },
      responses: { 201: json(AuthResultSchema, 'Signed in; the session cookie is set'), ...errors(409, 422) },
    }),
    async (c) => {
      const input = c.req.valid('json');
      const taken = () => new ApiError(409, 'duplicate_email', 'An account with this email already exists.', {
        email: 'An account with this email already exists.',
      });
      if (get(db, 'SELECT 1 AS x FROM users WHERE email = ?', input.email)) throw taken();
      const { id, suffix } = newWorkspaceId(db);
      const [, manager, viewer] = generatedUsers(suffix);
      if (!manager || !viewer) throw new Error('seed users missing');
      let created;
      try {
        created = await createWorkspace(db, id, input.workspaceName, [
          { name: input.name, email: input.email, password: input.password, role: 'admin' },
          manager,
          viewer,
        ], config.seedDate);
      } catch (err) {
        if (get(db, 'SELECT 1 AS x FROM users WHERE email = ?', input.email)) throw taken();
        throw err;
      }
      return c.json(signIn(c, db, created.workspace.id, 'usr_001'), 201);
    },
  );

  app.openapi(
    createRoute({
      method: 'post', path: '/api/auth/login', tags,
      summary: 'Sign in with email and password',
      request: { body: body(LoginSchema) },
      responses: { 200: json(AuthResultSchema, 'Signed in; the session cookie is set'), ...errors(401, 422, 423) },
    }),
    async (c) => {
      const { email, password } = c.req.valid('json');
      const user = get<UserRow>(db, 'SELECT * FROM users WHERE email = ?', email);
      dummyHash ??= hashPassword('not-a-real-password');
      const ok = await verifyPassword(password, user?.password_hash ?? (await dummyHash));
      if (!user || !ok) throw new ApiError(401, 'invalid_credentials', 'Wrong email or password.');
      if (user.locked === 1) throw new ApiError(423, 'account_locked', 'This account is locked. Ask an admin to unlock it.');
      return c.json(signIn(c, db, user.workspace_id, user.id), 200);
    },
  );

  app.openapi(
    createRoute({
      method: 'post', path: '/api/auth/logout', tags, security: secured,
      summary: 'End the current session and clear the cookie',
      description: 'Always answers 200, also when nobody is signed in.',
      responses: { 200: json(OkSchema, 'Signed out') },
    }),
    (c) => {
      const auth = c.get('auth');
      if (auth) run(db, 'DELETE FROM sessions WHERE token_hash = ?', auth.tokenHash);
      deleteCookie(c, SESSION_COOKIE, { path: '/' });
      return c.json({ ok: true as const }, 200);
    },
  );

  app.openapi(
    createRoute({
      method: 'get', path: '/api/me', tags, security: secured,
      summary: 'The signed-in user and workspace',
      responses: { 200: json(MeSchema, 'Who is signed in'), ...errors(401) },
    }),
    (c) => {
      const auth = requireAuth(c);
      return c.json({ user: auth.user, workspace: { id: auth.workspaceId, name: auth.workspaceName } }, 200);
    },
  );
}
