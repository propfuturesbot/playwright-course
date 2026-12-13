import { setTimeout as sleep } from 'node:timers/promises';
import { OpenAPIHono } from '@hono/zod-openapi';
import { bodyLimit } from 'hono/body-limit';
import { getCookie } from 'hono/cookie';
import { HTTPException } from 'hono/http-exception';
import type { ContentfulStatusCode } from 'hono/utils/http-status';
import { type Config, DEMO_WORKSPACE_ID, MAX_JSON_BYTES, MAX_UPLOAD_BYTES, SESSION_COOKIE, VERSION } from './config.ts';
import { type Db, get, openDb, run } from './db.ts';
import { readBuild } from './build.ts';
import { docsPage } from './docs.ts';
import { type Fields, ApiError, errorBody } from './errors.ts';
import type { App, AppEnv, Deps } from './http.ts';
import { findAuth, registerAuth } from './routes/auth.ts';
import { registerCustomers } from './routes/customers.ts';
import { registerGraphql } from './routes/graphql.ts';
import { registerMisc } from './routes/misc.ts';
import { registerOrders } from './routes/orders.ts';
import { registerPasskeys } from './routes/passkeys.ts';
import { registerStore } from './routes/store.ts';
import { registerTesting } from './routes/testing.ts';
import { ensureDemoWorkspace } from './seed.ts';
import { serveWeb } from './static.ts';

const HTTP_ERROR_CODES: Record<number, string> = {
  400: 'bad_request',
  401: 'unauthorized',
  403: 'forbidden',
  404: 'not_found',
  405: 'method_not_allowed',
  413: 'payload_too_large',
  415: 'unsupported_media_type',
};

const UPLOAD_PATH = /^\/api\/customers\/[^/]+\/attachments$/;

export interface Orderly {
  app: App;
  db: Db;
}

export async function createApp(config: Config): Promise<Orderly> {
  const db = openDb(config.dbPath);
  await ensureDemoWorkspace(db, config.seedDate);
  const deps: Deps = { db, config };

  const app: App = new OpenAPIHono<AppEnv>({
    // Schema failures on body, query and path become 422 with one message per field.
    defaultHook: (result, c) => {
      if (result.success) return;
      const fields: Fields = {};
      for (const issue of result.error.issues) {
        const key = issue.path.join('.') || '_';
        fields[key] ??= issue.message;
      }
      return c.json(errorBody('validation_error', 'Validation failed.', fields), 422);
    },
  });

  app.use('*', async (c, next) => {
    await next();
    c.header('X-Content-Type-Options', 'nosniff');
    c.header('X-Frame-Options', 'SAMEORIGIN');
    c.header('Referrer-Policy', 'same-origin');
    if (c.req.path.startsWith('/api/') && !c.res.headers.has('Cache-Control')) c.header('Cache-Control', 'no-store');
  });

  // Normal or buggy build (see build.ts), decided once per request.
  app.use('*', async (c, next) => {
    c.set('build', readBuild(c));
    await next();
  });

  const tooLarge = () => {
    throw new ApiError(413, 'payload_too_large', 'The request body is too large.');
  };
  const jsonLimit = bodyLimit({ maxSize: MAX_JSON_BYTES, onError: tooLarge });
  const uploadLimit = bodyLimit({ maxSize: MAX_UPLOAD_BYTES, onError: tooLarge });
  app.use('/api/*', (c, next) =>
    c.req.method === 'POST' && UPLOAD_PATH.test(c.req.path) ? uploadLimit(c, next) : jsonLimit(c, next),
  );

  // Who is calling: a bearer token wins over the session cookie.
  app.use('/api/*', async (c, next) => {
    const bearer = /^Bearer\s+(\S+)$/i.exec(c.req.header('authorization') ?? '')?.[1];
    const token = bearer ?? getCookie(c, SESSION_COOKIE);
    c.set('auth', token ? findAuth(db, token) : null);
    await next();
  });

  // One audit entry for every mutating call, whatever its outcome.
  app.use('/api/*', async (c, next) => {
    await next();
    if (['GET', 'HEAD', 'OPTIONS'].includes(c.req.method)) return;
    const auth = c.get('auth');
    let workspaceId = auth && get(db, 'SELECT 1 AS x FROM workspaces WHERE id = ?', auth.workspaceId) ? auth.workspaceId : null;
    // The public store works in "Demo Company" without a session, so its calls are listed there.
    if (!auth && c.req.path.startsWith('/api/store/')) workspaceId = DEMO_WORKSPACE_ID;
    run(
      db, 'INSERT INTO audit (workspace_id, at, user_id, method, path, status) VALUES (?, ?, ?, ?, ?, ?)',
      workspaceId, new Date().toISOString(), auth?.user.id ?? null, c.req.method, c.req.path.slice(0, 500), c.res.status,
    );
  });

  // Delay and fault switches, for tests and for students who want a slow or failing API.
  if (config.testApi) {
    app.use('/api/*', async (c, next) => {
      const delay = c.req.header('x-orderly-delay')?.trim() ?? '';
      if (/^\d{1,9}$/.test(delay)) await sleep(Math.min(Number(delay), 10000));
      const fail = c.req.header('x-orderly-fail')?.trim() ?? '';
      if (/^\d{3}$/.test(fail) && Number(fail) >= 400 && Number(fail) <= 599) {
        return c.json(
          errorBody('forced_failure', `Forced failure: the x-orderly-fail header asked for status ${fail}.`),
          Number(fail) as ContentfulStatusCode,
        );
      }
      await next();
    });
  }

  registerMisc(app, deps);
  registerAuth(app, deps);
  registerCustomers(app, deps);
  registerOrders(app, deps);
  registerStore(app, deps);
  registerPasskeys(app, deps);
  registerGraphql(app, deps);
  if (config.testApi) registerTesting(app, deps);

  app.openAPIRegistry.registerComponent('securitySchemes', 'bearerAuth', {
    type: 'http',
    scheme: 'bearer',
    description: 'The `token` returned by login, signup or POST /api/test/workspaces.',
  });
  app.openAPIRegistry.registerComponent('securitySchemes', 'cookieAuth', {
    type: 'apiKey',
    in: 'cookie',
    name: SESSION_COOKIE,
    description: 'The HttpOnly session cookie set by login and signup.',
  });
  app.doc31('/api/openapi.json', {
    openapi: '3.1.0',
    info: {
      title: 'Orderly API',
      version: VERSION,
      description:
        'The API of Orderly, a small back-office app built to be tested. Errors have the shape ' +
        '`{ "error": { "code", "message", "fields"? } }`. Every endpoint accepts the session cookie or a bearer token.',
      license: { name: 'MIT' },
    },
    servers: [{ url: '/', description: 'This server' }],
    tags: [
      { name: 'System' }, { name: 'Auth' }, { name: 'Customers' }, { name: 'Attachments' }, { name: 'Products' },
      { name: 'Orders' }, { name: 'Store' }, { name: 'Tasks' }, { name: 'Reports' }, { name: 'Widgets' }, { name: 'Users' }, { name: 'GraphQL' },
      ...(config.testApi ? [{ name: 'Test support' }] : []),
    ],
  });
  app.get('/api/docs', (c) =>
    c.html(docsPage(), 200, {
      'Content-Security-Policy': "default-src 'none'; connect-src 'self'; script-src 'unsafe-inline'; style-src 'unsafe-inline'",
    }),
  );

  app.all('/api/*', () => {
    throw new ApiError(404, 'not_found', 'No such API endpoint.');
  });
  app.get('*', (c) => serveWeb(c, config.webDist, config.webPublic));

  app.notFound((c) => c.json(errorBody('not_found', 'Not found.'), 404));
  app.onError((err, c) => {
    if (err instanceof ApiError) {
      return c.json(errorBody(err.code, err.message, err.fields), err.status as ContentfulStatusCode);
    }
    if (err instanceof HTTPException) {
      const code = HTTP_ERROR_CODES[err.status] ?? 'error';
      return c.json(errorBody(code, err.message || 'Request failed.'), err.status);
    }
    // The details go to the server log only, never to the client.
    console.error(`[orderly] ${c.req.method} ${c.req.path} failed:`, err);
    return c.json(errorBody('internal_error', 'Internal server error.'), 500);
  });

  return { app, db };
}
