import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));

/** Absolute path of the `app/` folder. */
export const APP_ROOT = path.resolve(here, '..', '..');

const pkg = JSON.parse(readFileSync(path.resolve(here, '..', 'package.json'), 'utf8')) as { version: string };
export const VERSION = pkg.version;

/**
 * The "seed clock": 09:00:00 UTC on the seed day. Every seeded timestamp is a fixed offset from it.
 * The seed day is `seedDate` (from ORDERLY_SEED_DATE) when set, else the current UTC date.
 */
export function seedClockMs(seedDate: string | undefined, now: number = Date.now()): number {
  const day = seedDate ?? new Date(now).toISOString().slice(0, 10);
  return Date.parse(`${day}T09:00:00.000Z`);
}

export const SESSION_COOKIE = 'orderly_session';
export const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;
export const SEED_PASSWORD = 'orderly123';
export const DEMO_WORKSPACE_ID = 'ws_demo';

/**
 * The demo user with a TOTP second factor (RFC 6238: SHA-1, 6 digits, 30-second steps).
 * The secret is public test data, printed in the README, so tests can compute the same code an authenticator app shows.
 */
export const TOTP_DEMO_EMAIL = 'totp@orderly.test';
export const TOTP_DEMO_USER_ID = 'usr_005';
export const TOTP_DEMO_SECRET = 'ORDERLYTOTPDEMOSECRETFORTESTS234';
/** How long a half-finished sign-in (TOTP step) or a passkey challenge stays valid. */
export const CHALLENGE_TTL_MS = 5 * 60 * 1000;

export const MAX_JSON_BYTES = 100 * 1024;
export const MAX_FILE_BYTES = 2 * 1024 * 1024;
export const MAX_FILES = 5;
/** Five files of 2 MB plus multipart overhead. */
export const MAX_UPLOAD_BYTES = MAX_FILES * MAX_FILE_BYTES + 1024 * 1024;

export interface Config {
  port: number;
  host: string | undefined;
  /** File path or `:memory:`. */
  dbPath: string;
  /** Pinned seed day (YYYY-MM-DD). Undefined means the current UTC date when a workspace is seeded or reset. */
  seedDate: string | undefined;
  /** Test endpoints and the delay / fault switches. */
  testApi: boolean;
  webDist: string;
  /** The web app's unbuilt static folder; its files are served when dist does not have them. */
  webPublic: string | undefined;
  reportDelayMs: number;
  reportReadyMs: number;
  /** How often the live order feed (WebSocket) sends a simulated order. */
  liveIntervalMs: number;
}

function intEnv(env: NodeJS.ProcessEnv, name: string, fallback: number, min: number, max: number): number {
  const raw = env[name];
  if (raw === undefined || raw.trim() === '') return fallback;
  const n = Number(raw);
  if (!Number.isInteger(n) || n < min || n > max) {
    throw new Error(`${name} must be an integer between ${min} and ${max}`);
  }
  return n;
}

/** ORDERLY_WEB_DIST: an absolute folder with a built web app (for a second server on a scratch build). */
function webDistFrom(env: NodeJS.ProcessEnv): string {
  const raw = env.ORDERLY_WEB_DIST?.trim();
  if (!raw) return path.join(APP_ROOT, 'web', 'dist');
  if (!path.isAbsolute(raw)) throw new Error('ORDERLY_WEB_DIST must be an absolute path');
  return path.resolve(raw);
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const dbEnv = env.ORDERLY_DB?.trim();
  const seedDate = env.ORDERLY_SEED_DATE?.trim() || undefined;
  if (seedDate !== undefined && (!/^\d{4}-\d{2}-\d{2}$/.test(seedDate) || Number.isNaN(Date.parse(`${seedDate}T00:00:00Z`)))) {
    throw new Error('ORDERLY_SEED_DATE must be a date like 2026-01-15');
  }
  return {
    port: intEnv(env, 'PORT', 4100, 0, 65535),
    host: env.HOST?.trim() || undefined,
    dbPath: dbEnv ? (dbEnv === ':memory:' ? dbEnv : path.resolve(APP_ROOT, dbEnv)) : path.join(APP_ROOT, '.data', 'orderly.db'),
    seedDate,
    testApi: env.ORDERLY_TEST_API?.trim() !== '0',
    webDist: webDistFrom(env),
    webPublic: path.join(APP_ROOT, 'web', 'public'),
    reportDelayMs: intEnv(env, 'ORDERLY_REPORT_DELAY_MS', 3000, 0, 60000),
    reportReadyMs: intEnv(env, 'ORDERLY_REPORT_READY_MS', 4000, 0, 60000),
    liveIntervalMs: intEnv(env, 'ORDERLY_LIVE_INTERVAL_MS', 2000, 100, 60000),
  };
}
