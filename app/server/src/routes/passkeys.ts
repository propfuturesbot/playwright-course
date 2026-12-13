import { createRoute, z } from '@hono/zod-openapi';
import {
  type AuthenticationResponseJSON, type RegistrationResponseJSON, generateAuthenticationOptions,
  generateRegistrationOptions, verifyAuthenticationResponse, verifyRegistrationResponse,
} from '@simplewebauthn/server';
import type { Context } from 'hono';
import { createChallenge, deleteChallenge, findChallenge } from '../challenges.ts';
import { all, get, run } from '../db.ts';
import { ApiError, notFound } from '../errors.ts';
import { type App, type AppEnv, type Deps, body, errors, json, requireAuth, secured } from '../http.ts';
import { AuthResultSchema, OkSchema } from '../schemas.ts';
import { signIn } from './auth.ts';

// Passkeys (WebAuthn). A signed-in user registers a passkey on /account/passkeys; anyone can then sign in
// with it on /login/passkey, without a password. The relying party id is the host name the app was opened on
// (localhost in the course), and the expected origin is the app's own origin.

interface PasskeyRow {
  id: string; workspace_id: string; user_id: string; name: string; public_key: Uint8Array; counter: number;
  transports: string; created_at: string; last_used_at: string | null;
}

const PasskeySchema = z
  .object({
    id: z.string().openapi({ description: 'The credential id (base64url)' }),
    name: z.string(),
    createdAt: z.string().openapi({ format: 'date-time' }),
    lastUsedAt: z.string().nullable().openapi({ format: 'date-time' }),
  })
  .openapi('Passkey');
const PasskeyListSchema = z.object({ items: z.array(PasskeySchema), total: z.number().int() }).openapi('PasskeyList');
const WebAuthnJson = z.record(z.string(), z.unknown());
const OptionsSchema = z
  .object({
    challengeId: z.string().openapi({ description: 'Send it back with the browser\'s answer. Valid for 5 minutes.' }),
    options: WebAuthnJson.openapi({ description: 'WebAuthn options in their JSON form, for `navigator.credentials`' }),
  })
  .openapi('PasskeyOptions');
const RegisterSchema = z
  .object({
    challengeId: z.string().min(1).max(200),
    name: z.string().trim().max(60).optional().openapi({ example: 'Work laptop' }),
    response: WebAuthnJson.openapi({ description: 'The result of `navigator.credentials.create()` in its JSON form' }),
  })
  .openapi('PasskeyRegister');
const PasskeyLoginSchema = z
  .object({
    challengeId: z.string().min(1).max(200),
    response: WebAuthnJson.openapi({ description: 'The result of `navigator.credentials.get()` in its JSON form' }),
  })
  .openapi('PasskeyLogin');
const PasskeyParam = z.object({
  id: z.string().max(1400).openapi({ param: { name: 'id', in: 'path' }, description: 'The credential id (base64url)' }),
});

const toPasskey = (r: PasskeyRow) => ({ id: r.id, name: r.name, createdAt: r.created_at, lastUsedAt: r.last_used_at });

/** Relying party id and origin of the request: the host the browser opened the app on. */
function party(c: Context<AppEnv>): { rpID: string; origin: string } {
  const url = new URL(c.req.url);
  return { rpID: url.hostname, origin: url.origin };
}

const failed = () => new ApiError(401, 'passkey_failed', 'The passkey could not be verified.');
const tags = ['Auth'];

export function registerPasskeys(app: App, { db }: Deps): void {
  app.openapi(
    createRoute({
      method: 'get', path: '/api/passkeys', tags, security: secured,
      summary: 'The signed-in user\'s passkeys',
      responses: { 200: json(PasskeyListSchema, 'Passkeys, oldest first'), ...errors(401) },
    }),
    (c) => {
      const auth = requireAuth(c);
      const rows = all<PasskeyRow>(
        db, 'SELECT * FROM passkeys WHERE workspace_id = ? AND user_id = ? ORDER BY created_at, id', auth.workspaceId, auth.user.id,
      );
      return c.json({ items: rows.map(toPasskey), total: rows.length }, 200);
    },
  );

  app.openapi(
    createRoute({
      method: 'post', path: '/api/passkeys/register/options', tags, security: secured,
      summary: 'Start adding a passkey: options for navigator.credentials.create()',
      responses: { 200: json(OptionsSchema, 'Registration options and their challenge id'), ...errors(401) },
    }),
    async (c) => {
      const auth = requireAuth(c);
      const { rpID } = party(c);
      const existing = all<{ id: string }>(
        db, 'SELECT id FROM passkeys WHERE workspace_id = ? AND user_id = ?', auth.workspaceId, auth.user.id,
      );
      const options = await generateRegistrationOptions({
        rpName: 'Orderly',
        rpID,
        userName: auth.user.email,
        userDisplayName: auth.user.name,
        userID: new TextEncoder().encode(`${auth.workspaceId}:${auth.user.id}`),
        attestationType: 'none',
        excludeCredentials: existing.map((p) => ({ id: p.id })),
        authenticatorSelection: { residentKey: 'required', userVerification: 'preferred' },
      });
      const challengeId = createChallenge(db, 'passkey-register', {
        workspaceId: auth.workspaceId, userId: auth.user.id, challenge: options.challenge,
      });
      return c.json({ challengeId, options: options as unknown as Record<string, unknown> }, 200);
    },
  );

  app.openapi(
    createRoute({
      method: 'post', path: '/api/passkeys/register', tags, security: secured,
      summary: 'Finish adding a passkey with the browser\'s answer',
      request: { body: body(RegisterSchema) },
      responses: { 201: json(PasskeySchema, 'The new passkey'), ...errors(401, 422) },
    }),
    async (c) => {
      const auth = requireAuth(c);
      const input = c.req.valid('json');
      const row = findChallenge(db, input.challengeId, 'passkey-register');
      if (!row || row.workspace_id !== auth.workspaceId || row.user_id !== auth.user.id || !row.challenge) {
        throw new ApiError(422, 'challenge_expired', 'This passkey request has expired. Try again.');
      }
      deleteChallenge(db, row.token_hash);
      const { rpID, origin } = party(c);
      let verification;
      try {
        verification = await verifyRegistrationResponse({
          response: input.response as unknown as RegistrationResponseJSON,
          expectedChallenge: row.challenge,
          expectedOrigin: origin,
          expectedRPID: rpID,
          requireUserVerification: false,
        });
      } catch (err) {
        throw new ApiError(422, 'passkey_invalid', `The passkey could not be registered: ${(err as Error).message}`);
      }
      if (!verification.verified) throw new ApiError(422, 'passkey_invalid', 'The passkey could not be registered.');
      const { credential } = verification.registrationInfo;
      if (get(db, 'SELECT 1 AS x FROM passkeys WHERE id = ?', credential.id)) {
        throw new ApiError(422, 'passkey_exists', 'This passkey is already registered.');
      }
      const count = get<{ n: number }>(
        db, 'SELECT COUNT(*) AS n FROM passkeys WHERE workspace_id = ? AND user_id = ?', auth.workspaceId, auth.user.id,
      )?.n ?? 0;
      const now = new Date().toISOString();
      run(
        db,
        `INSERT INTO passkeys (id, workspace_id, user_id, name, public_key, counter, transports, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        credential.id, auth.workspaceId, auth.user.id, input.name || `Passkey ${count + 1}`, credential.publicKey,
        credential.counter, JSON.stringify(credential.transports ?? []), now,
      );
      const created = get<PasskeyRow>(db, 'SELECT * FROM passkeys WHERE id = ?', credential.id);
      if (!created) throw new Error('passkey was not stored');
      return c.json(toPasskey(created), 201);
    },
  );

  app.openapi(
    createRoute({
      method: 'delete', path: '/api/passkeys/{id}', tags, security: secured,
      summary: 'Remove one of your passkeys',
      request: { params: PasskeyParam },
      responses: { 200: json(OkSchema, 'Removed'), ...errors(401, 404) },
    }),
    (c) => {
      const auth = requireAuth(c);
      const { id } = c.req.valid('param');
      const removed = run(db, 'DELETE FROM passkeys WHERE id = ? AND workspace_id = ? AND user_id = ?', id, auth.workspaceId, auth.user.id);
      if (removed === 0) throw notFound('Passkey');
      return c.json({ ok: true as const }, 200);
    },
  );

  app.openapi(
    createRoute({
      method: 'post', path: '/api/auth/passkey/options', tags,
      summary: 'Start a passkey sign-in: options for navigator.credentials.get()',
      description: 'No email needed: the browser offers the passkeys it holds for this site.',
      responses: { 200: json(OptionsSchema, 'Authentication options and their challenge id') },
    }),
    async (c) => {
      const { rpID } = party(c);
      const options = await generateAuthenticationOptions({ rpID, userVerification: 'preferred' });
      const challengeId = createChallenge(db, 'passkey-login', { challenge: options.challenge });
      return c.json({ challengeId, options: options as unknown as Record<string, unknown> }, 200);
    },
  );

  app.openapi(
    createRoute({
      method: 'post', path: '/api/auth/passkey', tags,
      summary: 'Sign in with a passkey',
      request: { body: body(PasskeyLoginSchema) },
      responses: { 200: json(AuthResultSchema, 'Signed in; the session cookie is set'), ...errors(401, 422, 423) },
    }),
    async (c) => {
      const input = c.req.valid('json');
      const row = findChallenge(db, input.challengeId, 'passkey-login');
      if (!row || !row.challenge) throw new ApiError(401, 'challenge_expired', 'This sign-in has expired. Try again.');
      deleteChallenge(db, row.token_hash);
      const response = input.response as unknown as AuthenticationResponseJSON;
      const passkey = typeof response.id === 'string' ? get<PasskeyRow>(db, 'SELECT * FROM passkeys WHERE id = ?', response.id) : undefined;
      if (!passkey) throw new ApiError(401, 'passkey_unknown', 'This passkey is not registered with Orderly.');
      const { rpID, origin } = party(c);
      let verification;
      try {
        verification = await verifyAuthenticationResponse({
          response,
          expectedChallenge: row.challenge,
          expectedOrigin: origin,
          expectedRPID: rpID,
          credential: {
            id: passkey.id,
            publicKey: new Uint8Array(passkey.public_key),
            counter: passkey.counter,
            transports: JSON.parse(passkey.transports) as never,
          },
          requireUserVerification: false,
        });
      } catch {
        throw failed();
      }
      if (!verification.verified) throw failed();
      const user = get<{ locked: number }>(
        db, 'SELECT locked FROM users WHERE workspace_id = ? AND id = ?', passkey.workspace_id, passkey.user_id,
      );
      if (!user) throw failed();
      if (user.locked === 1) throw new ApiError(423, 'account_locked', 'This account is locked. Ask an admin to unlock it.');
      run(
        db, 'UPDATE passkeys SET counter = ?, last_used_at = ? WHERE id = ?',
        verification.authenticationInfo.newCounter, new Date().toISOString(), passkey.id,
      );
      return c.json(signIn(c, db, passkey.workspace_id, passkey.user_id), 200);
    },
  );
}
