import { createApp } from '../src/app.ts';
import { type Config, loadConfig } from '../src/config.ts';
import type { App } from '../src/http.ts';

export interface Reply<T = any> { // eslint-disable-line @typescript-eslint/no-explicit-any
  status: number;
  headers: Headers;
  body: T;
  text: string;
}

export type Call = <T = any>( // eslint-disable-line @typescript-eslint/no-explicit-any
  method: string,
  path: string,
  options?: { json?: unknown; body?: RequestInit['body']; headers?: Record<string, string>; token?: string | null },
) => Promise<Reply<T>>;

export interface TestUser { id: string; name: string; email: string; password: string; role: string; token: string }
export interface TestWorkspace {
  workspace: { id: string; name: string };
  users: { admin: TestUser; manager: TestUser; viewer: TestUser };
}

/** The seed day every test app is pinned to, so seeded dates are the same on every run. */
export const SEED_DATE = '2026-01-15';

/** An app on an in-memory database with fast reports and a pinned seed day. */
export async function startApp(overrides: Partial<Config> = {}): Promise<{ app: App; call: Call; close: () => void }> {
  const config: Config = { ...loadConfig({ ORDERLY_DB: ':memory:', ORDERLY_SEED_DATE: SEED_DATE }), reportDelayMs: 20, reportReadyMs: 60, ...overrides };
  const { app, db } = await createApp(config);
  return { app, call: caller(app), close: () => db.close() };
}

/** Returns a function that calls the app in-process, optionally with a default bearer token. */
export function caller(app: App, defaultToken?: string): Call {
  return async (method, path, options = {}) => {
    const headers: Record<string, string> = { ...options.headers };
    const token = options.token === undefined ? defaultToken : options.token;
    if (token) headers.authorization = `Bearer ${token}`;
    let body = options.body;
    if (options.json !== undefined) {
      headers['content-type'] = 'application/json';
      body = JSON.stringify(options.json);
    }
    const res = await app.request(path, { method, headers, body });
    const text = await res.text();
    let parsed: unknown = text;
    if ((res.headers.get('content-type') ?? '').includes('application/json')) parsed = JSON.parse(text);
    return { status: res.status, headers: res.headers, body: parsed as never, text };
  };
}

/** A fresh seeded workspace with one caller per role. */
export async function freshWorkspace(app: App) {
  const res = await caller(app)<TestWorkspace>('POST', '/api/test/workspaces');
  if (res.status !== 201) throw new Error(`could not create a test workspace: ${res.status} ${res.text}`);
  return {
    ...res.body,
    admin: caller(app, res.body.users.admin.token),
    manager: caller(app, res.body.users.manager.token),
    viewer: caller(app, res.body.users.viewer.token),
  };
}
