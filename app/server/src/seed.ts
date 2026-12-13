import { DEMO_WORKSPACE_ID, SEED_PASSWORD, TOTP_DEMO_EMAIL, TOTP_DEMO_SECRET, TOTP_DEMO_USER_ID, seedClockMs } from './config.ts';
import { type Db, DATA_TABLES, get, makeId, run, transaction } from './db.ts';
import { hashPassword, randomSuffix } from './security.ts';

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

const iso = (ms: number) => new Date(ms).toISOString();
const isoDate = (ms: number) => iso(ms).slice(0, 10);
const pick = <T>(list: readonly T[], i: number): T => list[i % list.length] as T;

// All names below are invented. They do not refer to real people or companies.
const FIRST_NAMES = ['Avery', 'Blake', 'Carmen', 'Dana', 'Elliot', 'Farah', 'Glenn', 'Harper', 'Imani', 'Jonas'];
const LAST_NAMES = [
  'Abbot', 'Birch', 'Calloway', 'Draper', 'Ellery', 'Fenwick',
  'Garrow', 'Holloway', 'Ingram', 'Jessop', 'Kestrel', 'Lowry',
];
const COMPANIES = [
  'Bluefern Supply', 'Copperline Works', 'Driftwood Labs', 'Emberfield Foods', 'Foxglove Print',
  'Granite Peak Tools', 'Harborlight Travel', 'Ironwood Freight', 'Juniper Health', 'Kitefield Media',
  'Lanternworks', 'Mossbank Textiles', 'Northgate Robotics', 'Oakhollow Farms', 'Pinecrest Studio',
];
export const SEED_COUNTRIES = ['US', 'GB', 'DE', 'FR', 'IN', 'JP', 'BR', 'CA'];
const STATUSES = ['active', 'active', 'active', 'inactive', 'lead'];

export const PRODUCT_CATEGORIES = ['Office supplies', 'Furniture', 'Electronics', 'Software'];
const PRODUCTS: [category: number, prefix: string, name: string, price: number][] = [
  [0, 'OFF', 'Notebook A5', 450],
  [0, 'OFF', 'Gel pens (pack of 10)', 899],
  [0, 'OFF', 'Sticky notes', 325],
  [0, 'OFF', 'Desk organiser', 1899],
  [0, 'OFF', 'Printer paper (500 sheets)', 749],
  [0, 'OFF', 'Whiteboard markers', 1150],
  [1, 'FUR', 'Standing desk', 42900],
  [1, 'FUR', 'Task chair', 18900],
  [1, 'FUR', 'Bookshelf', 9900],
  [1, 'FUR', 'Filing cabinet', 12900],
  [1, 'FUR', 'Monitor arm', 7900],
  [1, 'FUR', 'Footrest', 3900],
  [2, 'ELE', 'Wireless keyboard', 5900],
  [2, 'ELE', 'Wireless mouse', 2900],
  [2, 'ELE', 'USB-C hub', 4500],
  [2, 'ELE', 'Webcam', 6900],
  [2, 'ELE', 'Headset', 8900],
  [2, 'ELE', 'Monitor 27 inch', 27900],
  [3, 'SOF', 'Invoicing licence', 9900],
  [3, 'SOF', 'Backup plan (1 year)', 5900],
  [3, 'SOF', 'Team chat seat', 1200],
  [3, 'SOF', 'Password manager seat', 800],
  [3, 'SOF', 'Design suite licence', 24900],
  [3, 'SOF', 'Support plan', 14900],
];

const ORDER_STATUSES = ['draft', 'placed', 'paid', 'shipped', 'cancelled'];
const PRIORITIES = ['normal', 'low', 'high'];
const TASK_COLUMNS = ['todo', 'doing', 'done'];
/** Order due dates in days from the seed day: some overdue, one today, the rest ahead. */
export const ORDER_DUE_OFFSETS = [-10, -3, -1, 0, 1, 3, 7, 14, 30];
/** Task due dates in days from the seed day, by task. */
export const TASK_DUE_OFFSETS = [-1, 0, 2, 5, 1, 3, 7, -2, 10];

/** Days before the seed day on which customer `i` (0 to 59) was created: 90 down to 2, id order is creation order. */
export const customerDaysBack = (i: number) => 90 - Math.floor(i * 1.5);
/**
 * Days before the seed day on which order `i` (0 to 39) was created. The first 20 run from 45 to 7 days back;
 * the last 20 fall in the last 5 days, so 8 paid or shipped orders are in the seed day's month from the 6th on.
 */
export const orderDaysBack = (i: number) => (i < 20 ? 45 - 2 * i : Math.floor(((39 - i) * 5) / 19));
const TASK_TITLES = [
  'Call new leads', 'Prepare price list', 'Review overdue orders',
  'Update product photos', 'Check stock levels', 'Reply to supplier',
  'Send welcome letters', 'Archive old invoices', 'Plan team meeting',
];

export interface SeedProduct {
  id: string;
  sku: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  active: boolean;
}

export function seedProducts(): SeedProduct[] {
  const perPrefix = new Map<string, number>();
  return PRODUCTS.map(([category, prefix, name, price], i) => {
    const n = (perPrefix.get(prefix) ?? 0) + 1;
    perPrefix.set(prefix, n);
    return {
      id: makeId('prd', i + 1),
      sku: `${prefix}-${String(n).padStart(3, '0')}`,
      name,
      category: pick(PRODUCT_CATEGORIES, category),
      price,
      stock: i === 11 ? 0 : 5 + ((i * 13) % 50),
      active: i !== 5 && i !== 17,
    };
  });
}

/** Deletes every data row of a workspace (users and sessions stay). */
export function clearWorkspaceData(db: Db, workspaceId: string): void {
  for (const table of DATA_TABLES) run(db, `DELETE FROM ${table} WHERE workspace_id = ?`, workspaceId);
}

/**
 * Writes the exact seed into a workspace: 60 customers, 24 products, 40 orders, 9 tasks and
 * 2 attachments on the first customer. Ids and values are the same every time; every date is a fixed offset from
 * the seed day (`seedDate`, or today in UTC), at fixed times of day.
 */
export function seedWorkspaceData(db: Db, workspaceId: string, seedDate: string | undefined): void {
  const ws = workspaceId;
  const clock = seedClockMs(seedDate);

  for (let i = 0; i < 60; i++) {
    const first = pick(FIRST_NAMES, i);
    const last = pick(LAST_NAMES, i);
    const createdAt = iso(clock - customerDaysBack(i) * DAY);
    run(
      db,
      `INSERT INTO customers (workspace_id, id, name, email, phone, company, country, status, tier, notes, newsletter,
         created_at, updated_at, version) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
      ws,
      makeId('cus', i + 1),
      `${first} ${last}`,
      `${first}.${last}@example.test`.toLowerCase(),
      `+1 555 01${String(i).padStart(2, '0')}`,
      pick(COMPANIES, i),
      pick(SEED_COUNTRIES, i),
      pick(STATUSES, i),
      i % 10 === 9 ? 'platinum' : i % 4 === 3 ? 'gold' : 'standard',
      i === 0 ? 'Prefers email. Orders office supplies every quarter.' : '',
      i % 3 === 0 ? 1 : 0,
      createdAt,
      createdAt,
    );
  }

  const products = seedProducts();
  for (const p of products) {
    run(
      db,
      'INSERT INTO products (workspace_id, id, sku, name, category, price, stock, active) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      ws, p.id, p.sku, p.name, p.category, p.price, p.stock, p.active ? 1 : 0,
    );
  }

  for (let i = 0; i < 40; i++) {
    const lines = [];
    for (let k = 0; k < 1 + (i % 3); k++) {
      const product = pick(products, i * 5 + k * 7);
      const quantity = 1 + ((i + k) % 4);
      lines.push({
        productId: product.id,
        productName: product.name,
        sku: product.sku,
        quantity,
        unitPrice: product.price,
        lineTotal: quantity * product.price,
      });
    }
    const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
    const discount = i % 8 === 7 ? 10 : 0;
    const status = pick(ORDER_STATUSES, i);
    const createdAt = iso(clock - orderDaysBack(i) * DAY);
    run(
      db,
      `INSERT INTO orders (workspace_id, id, number, customer_id, status, lines, subtotal, discount_percent, total,
         due_date, ship_after, priority, gift_wrap, note, cancel_reason, created_at, updated_at, version)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?, ?, ?, ?, ?, 1)`,
      ws,
      makeId('ord', i + 1),
      `ORD-${1001 + i}`,
      makeId('cus', (i % 20) + 1),
      status,
      JSON.stringify(lines),
      subtotal,
      discount,
      Math.round((subtotal * (100 - discount)) / 100),
      isoDate(clock + pick(ORDER_DUE_OFFSETS, i) * DAY),
      pick(PRIORITIES, i),
      i % 4 === 0 ? 1 : 0,
      i % 10 === 3 ? 'Leave at reception.' : '',
      status === 'cancelled' ? 'Customer changed their mind' : null,
      createdAt,
      createdAt,
    );
  }

  TASK_TITLES.forEach((title, i) => {
    run(
      db,
      'INSERT INTO tasks (workspace_id, id, title, col, position, assignee_id, due_date) VALUES (?, ?, ?, ?, ?, ?, ?)',
      ws,
      makeId('tsk', i + 1),
      title,
      pick(TASK_COLUMNS, Math.floor(i / 3)),
      i % 3,
      makeId('usr', (i % 3) + 1),
      isoDate(clock + pick(TASK_DUE_OFFSETS, i) * DAY),
    );
  });

  const files: [name: string, mime: string, text: string][] = [
    ['welcome-letter.txt', 'text/plain', 'Welcome to Orderly.\nThis letter is seed data for the first customer.\n'],
    ['price-list.csv', 'text/csv', 'sku,name,price\nOFF-001,Notebook A5,4.50\nOFF-002,Gel pens (pack of 10),8.99\n'],
  ];
  files.forEach(([name, mime, text], i) => {
    const content = new TextEncoder().encode(text);
    run(
      db,
      `INSERT INTO attachments (workspace_id, id, customer_id, file_name, size, mime_type, uploaded_at, content)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      ws, makeId('att', i + 1), makeId('cus', 1), name, content.byteLength, mime, iso(clock - DAY + i * HOUR), content,
    );
  });

  const counters: [string, number][] = [['customer', 60], ['product', 24], ['order', 40], ['task', 9], ['attachment', 2]];
  for (const [name, value] of counters) {
    run(db, 'INSERT INTO counters (workspace_id, name, value) VALUES (?, ?, ?)', ws, name, value);
  }
}

export function reseedWorkspace(db: Db, workspaceId: string, seedDate: string | undefined): void {
  transaction(db, () => {
    clearWorkspaceData(db, workspaceId);
    seedWorkspaceData(db, workspaceId, seedDate);
  });
}

export interface NewUser {
  name: string;
  email: string;
  password: string;
  role: 'admin' | 'manager' | 'viewer';
  locked?: boolean;
}

export interface CreatedWorkspace {
  workspace: { id: string; name: string };
  users: { id: string; name: string; email: string; role: NewUser['role']; locked: boolean }[];
}

/** Creates a workspace with its users (ids `usr_001`, `usr_002`, ...) and the full seed. */
export async function createWorkspace(
  db: Db, id: string, name: string, users: NewUser[], seedDate: string | undefined,
): Promise<CreatedWorkspace> {
  const hashes = await Promise.all(users.map((u) => hashPassword(u.password)));
  return transaction(db, () => {
    run(db, 'INSERT INTO workspaces (id, name, created_at) VALUES (?, ?, ?)', id, name, new Date().toISOString());
    const created = users.map((u, i) => {
      const userId = makeId('usr', i + 1);
      run(
        db,
        'INSERT INTO users (workspace_id, id, name, email, password_hash, role, locked) VALUES (?, ?, ?, ?, ?, ?, ?)',
        id, userId, u.name, u.email.toLowerCase(), hashes[i] ?? '', u.role, u.locked ? 1 : 0,
      );
      return { id: userId, name: u.name, email: u.email.toLowerCase(), role: u.role, locked: Boolean(u.locked) };
    });
    seedWorkspaceData(db, id, seedDate);
    return { workspace: { id, name }, users: created };
  });
}

/** The three seed users of a generated workspace. `suffix` keeps the emails unique. */
export function generatedUsers(suffix: string): NewUser[] {
  return [
    { name: 'Morgan Admin', email: `admin.${suffix}@orderly.test`, password: SEED_PASSWORD, role: 'admin' },
    { name: 'Riley Manager', email: `manager.${suffix}@orderly.test`, password: SEED_PASSWORD, role: 'manager' },
    { name: 'Casey Viewer', email: `viewer.${suffix}@orderly.test`, password: SEED_PASSWORD, role: 'viewer' },
  ];
}

export function newWorkspaceId(db: Db): { id: string; suffix: string } {
  for (;;) {
    const suffix = randomSuffix();
    const id = `ws_${suffix}`;
    if (!get(db, 'SELECT 1 AS x FROM workspaces WHERE id = ?', id)) return { id, suffix };
  }
}

/** Creates the default "Demo Company" workspace on first start. */
export async function ensureDemoWorkspace(db: Db, seedDate: string | undefined): Promise<void> {
  if (!get(db, 'SELECT 1 AS x FROM workspaces WHERE id = ?', DEMO_WORKSPACE_ID)) {
    await createWorkspace(db, DEMO_WORKSPACE_ID, 'Demo Company', [
      { name: 'Morgan Admin', email: 'admin@orderly.test', password: SEED_PASSWORD, role: 'admin' },
      { name: 'Riley Manager', email: 'manager@orderly.test', password: SEED_PASSWORD, role: 'manager' },
      { name: 'Casey Viewer', email: 'viewer@orderly.test', password: SEED_PASSWORD, role: 'viewer' },
      { name: 'Jordan Locked', email: 'locked@orderly.test', password: SEED_PASSWORD, role: 'viewer', locked: true },
    ], seedDate);
  }
  await ensureTotpDemoUser(db);
}

/**
 * The demo user with a second factor (TOTP). Added on its own, so a database created before the
 * user existed gets it too. Its secret is public test data, documented in the README.
 */
async function ensureTotpDemoUser(db: Db): Promise<void> {
  if (get(db, 'SELECT 1 AS x FROM users WHERE email = ?', TOTP_DEMO_EMAIL)) return;
  const hash = await hashPassword(SEED_PASSWORD);
  transaction(db, () => {
    run(
      db,
      'INSERT INTO users (workspace_id, id, name, email, password_hash, role, locked) VALUES (?, ?, ?, ?, ?, ?, 0)',
      DEMO_WORKSPACE_ID, TOTP_DEMO_USER_ID, 'Avery Secure', TOTP_DEMO_EMAIL, hash, 'admin',
    );
    run(
      db, 'INSERT INTO totp_secrets (workspace_id, user_id, secret) VALUES (?, ?, ?)',
      DEMO_WORKSPACE_ID, TOTP_DEMO_USER_ID, TOTP_DEMO_SECRET,
    );
  });
}

export function deleteWorkspace(db: Db, workspaceId: string): void {
  transaction(db, () => {
    clearWorkspaceData(db, workspaceId);
    run(db, 'DELETE FROM sessions WHERE workspace_id = ?', workspaceId);
    run(db, 'DELETE FROM passkeys WHERE workspace_id = ?', workspaceId);
    run(db, 'DELETE FROM totp_secrets WHERE workspace_id = ?', workspaceId);
    run(db, 'DELETE FROM challenges WHERE workspace_id = ?', workspaceId);
    run(db, 'DELETE FROM users WHERE workspace_id = ?', workspaceId);
    run(db, 'DELETE FROM workspaces WHERE id = ?', workspaceId);
  });
}
