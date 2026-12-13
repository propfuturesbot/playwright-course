import type { OpenAPIHono, z } from '@hono/zod-openapi';
import type { Build } from './build.ts';
import type { Config } from './config.ts';
import type { Db } from './db.ts';
import { ApiError, forbidden, unauthorized } from './errors.ts';
import { ErrorSchema } from './schemas.ts';

export type Role = 'admin' | 'manager' | 'viewer';

export interface Auth {
  workspaceId: string;
  workspaceName: string;
  tokenHash: string;
  user: { id: string; name: string; email: string; role: Role; locked: boolean };
}

export type AppEnv = { Variables: { auth: Auth | null; build: Build } };
export type App = OpenAPIHono<AppEnv>;
export interface Deps {
  db: Db;
  config: Config;
}

interface HasAuth {
  get(key: 'auth'): Auth | null;
}

const RANK: Record<Role, number> = { viewer: 0, manager: 1, admin: 2 };

export function requireAuth(c: HasAuth): Auth {
  const auth = c.get('auth');
  if (!auth) throw unauthorized();
  return auth;
}

/** Signed in and at least `role` (viewer < manager < admin). */
export function requireRole(c: HasAuth, role: Role): Auth {
  const auth = requireAuth(c);
  if (RANK[auth.user.role] < RANK[role]) throw forbidden();
  return auth;
}

// ---- Route definition helpers ----

export const json = <T extends z.ZodType>(schema: T, description: string) => ({
  description,
  content: { 'application/json': { schema } },
});

export const body = <T extends z.ZodType>(schema: T) => ({
  required: true,
  content: { 'application/json': { schema } },
});

const ERROR_TEXT: Record<number, string> = {
  400: 'Malformed request',
  401: 'Not signed in',
  402: 'The card was declined (`card_declined`)',
  403: 'The role does not allow this',
  404: 'Not found',
  409: 'Conflict with the current state',
  412: 'The If-Match version is stale',
  413: 'Body or file too large',
  422: 'Validation failed (see `fields`)',
  423: 'The account is locked',
};

type ErrorResponse = ReturnType<typeof json<typeof ErrorSchema>>;

/** Error responses for the OpenAPI document. Handlers throw `ApiError`; they never return these. */
export function errors<const C extends readonly number[]>(...codes: C): { [K in C[number]]: ErrorResponse } {
  const out: Record<number, ErrorResponse> = {};
  for (const code of codes) out[code] = json(ErrorSchema, ERROR_TEXT[code] ?? 'Error');
  return out;
}

/** Both ways to authenticate, for the OpenAPI document. */
export const secured: Record<string, string[]>[] = [{ bearerAuth: [] }, { cookieAuth: [] }];

/** Escapes `%`, `_` and `\` for a `LIKE ... ESCAPE '\'` pattern. */
export function likePattern(q: string): string {
  return `%${q.replace(/[\\%_]/g, (ch) => `\\${ch}`)}%`;
}

/** `Content-Disposition: attachment` with a safe ASCII fallback and the UTF-8 name. */
export function attachmentDisposition(fileName: string): string {
  const ascii = fileName.replace(/[^\x20-\x7e]/g, '_').replace(/["\\]/g, '_');
  return `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(fileName)}`;
}

/**
 * Checks an `If-Match` header against a version. No header means no check.
 * Accepts `"3"`, `W/"3"`, `3` and `*`.
 */
export function checkIfMatch(header: string | undefined, version: number, what: string): void {
  if (header === undefined) return;
  const tags = header.split(',').map((tag) => tag.trim().replace(/^W\//, '').replace(/^"(.*)"$/, '$1'));
  if (tags.includes('*') || tags.includes(String(version))) return;
  throw new ApiError(412, 'precondition_failed', `This ${what} was changed by someone else. Reload and try again.`);
}

export const etag = (version: number) => `"${version}"`;
