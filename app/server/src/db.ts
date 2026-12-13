import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

export type Db = DatabaseSync;
export type Row = Record<string, unknown>;
export type Param = string | number | bigint | null | Uint8Array;

const SCHEMA = `
CREATE TABLE IF NOT EXISTS workspaces (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS users (
  workspace_id TEXT NOT NULL,
  id TEXT NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'manager', 'viewer')),
  locked INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (workspace_id, id)
);
CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  report_started_at INTEGER
);
CREATE INDEX IF NOT EXISTS sessions_workspace ON sessions (workspace_id);
CREATE TABLE IF NOT EXISTS counters (
  workspace_id TEXT NOT NULL,
  name TEXT NOT NULL,
  value INTEGER NOT NULL,
  PRIMARY KEY (workspace_id, name)
);
CREATE TABLE IF NOT EXISTS customers (
  workspace_id TEXT NOT NULL,
  id TEXT NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  company TEXT NOT NULL,
  country TEXT NOT NULL,
  status TEXT NOT NULL,
  tier TEXT NOT NULL,
  notes TEXT NOT NULL,
  newsletter INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  version INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (workspace_id, id),
  UNIQUE (workspace_id, email)
);
CREATE TABLE IF NOT EXISTS products (
  workspace_id TEXT NOT NULL,
  id TEXT NOT NULL,
  sku TEXT NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  price INTEGER NOT NULL,
  stock INTEGER NOT NULL,
  active INTEGER NOT NULL,
  PRIMARY KEY (workspace_id, id)
);
CREATE TABLE IF NOT EXISTS orders (
  workspace_id TEXT NOT NULL,
  id TEXT NOT NULL,
  number TEXT NOT NULL,
  customer_id TEXT NOT NULL,
  status TEXT NOT NULL,
  lines TEXT NOT NULL,
  subtotal INTEGER NOT NULL,
  discount_percent INTEGER NOT NULL DEFAULT 0,
  total INTEGER NOT NULL,
  due_date TEXT,
  ship_after TEXT,
  priority TEXT NOT NULL,
  gift_wrap INTEGER NOT NULL,
  note TEXT NOT NULL,
  cancel_reason TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  version INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (workspace_id, id)
);
CREATE INDEX IF NOT EXISTS orders_customer ON orders (workspace_id, customer_id);
CREATE TABLE IF NOT EXISTS tasks (
  workspace_id TEXT NOT NULL,
  id TEXT NOT NULL,
  title TEXT NOT NULL,
  col TEXT NOT NULL,
  position INTEGER NOT NULL,
  assignee_id TEXT,
  due_date TEXT,
  PRIMARY KEY (workspace_id, id)
);
CREATE TABLE IF NOT EXISTS attachments (
  workspace_id TEXT NOT NULL,
  id TEXT NOT NULL,
  customer_id TEXT NOT NULL,
  file_name TEXT NOT NULL,
  size INTEGER NOT NULL,
  mime_type TEXT NOT NULL,
  uploaded_at TEXT NOT NULL,
  content BLOB NOT NULL,
  PRIMARY KEY (workspace_id, id)
);
CREATE TABLE IF NOT EXISTS payments (
  workspace_id TEXT NOT NULL,
  order_id TEXT NOT NULL,
  card_last4 TEXT NOT NULL,
  amount INTEGER NOT NULL,
  created_at TEXT NOT NULL,
  PRIMARY KEY (workspace_id, order_id)
);
CREATE TABLE IF NOT EXISTS audit (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  workspace_id TEXT,
  at TEXT NOT NULL,
  user_id TEXT,
  method TEXT NOT NULL,
  path TEXT NOT NULL,
  status INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS audit_workspace ON audit (workspace_id);
CREATE TABLE IF NOT EXISTS totp_secrets (
  workspace_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  secret TEXT NOT NULL,
  PRIMARY KEY (workspace_id, user_id)
);
CREATE TABLE IF NOT EXISTS challenges (
  token_hash TEXT PRIMARY KEY,
  kind TEXT NOT NULL,
  workspace_id TEXT,
  user_id TEXT,
  challenge TEXT,
  attempts INTEGER NOT NULL DEFAULT 0,
  expires_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS passkeys (
  id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  public_key BLOB NOT NULL,
  counter INTEGER NOT NULL,
  transports TEXT NOT NULL,
  created_at TEXT NOT NULL,
  last_used_at TEXT
);
CREATE INDEX IF NOT EXISTS passkeys_user ON passkeys (workspace_id, user_id);
`;

/** Tables whose rows belong to a workspace and are rebuilt by the seed. */
export const DATA_TABLES = ['customers', 'products', 'orders', 'tasks', 'attachments', 'payments', 'counters', 'audit'] as const;

export function openDb(dbPath: string): Db {
  if (dbPath !== ':memory:') {
    const dir = path.dirname(dbPath);
    mkdirSync(dir, { recursive: true });
    // The data folder ignores itself, so the database can never be committed by accident.
    const ignore = path.join(dir, '.gitignore');
    if (!existsSync(ignore)) writeFileSync(ignore, '*\n');
  }
  const db = new DatabaseSync(dbPath);
  if (dbPath !== ':memory:') db.exec('PRAGMA journal_mode = WAL');
  db.exec('PRAGMA busy_timeout = 5000');
  db.exec(SCHEMA);
  return db;
}

export function all<T = Row>(db: Db, sql: string, ...params: Param[]): T[] {
  return db.prepare(sql).all(...params) as T[];
}

export function get<T = Row>(db: Db, sql: string, ...params: Param[]): T | undefined {
  return db.prepare(sql).get(...params) as T | undefined;
}

export function run(db: Db, sql: string, ...params: Param[]): number {
  return Number(db.prepare(sql).run(...params).changes);
}

/** Runs `fn` in a transaction. node:sqlite is synchronous, so `fn` must be too. */
export function transaction<T>(db: Db, fn: () => T): T {
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = fn();
    db.exec('COMMIT');
    return result;
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

/** Next number of a per-workspace sequence (customers, orders, ...). */
export function nextCounter(db: Db, workspaceId: string, name: string): number {
  run(
    db,
    `INSERT INTO counters (workspace_id, name, value) VALUES (?, ?, 1)
     ON CONFLICT (workspace_id, name) DO UPDATE SET value = value + 1`,
    workspaceId,
    name,
  );
  const row = get<{ value: number }>(db, 'SELECT value FROM counters WHERE workspace_id = ? AND name = ?', workspaceId, name);
  return row?.value ?? 1;
}

export function makeId(prefix: string, n: number): string {
  return `${prefix}_${String(n).padStart(3, '0')}`;
}
