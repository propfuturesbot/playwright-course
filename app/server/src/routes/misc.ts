import { setTimeout as sleep } from 'node:timers/promises';
import { createRoute, z } from '@hono/zod-openapi';
import { isBuggy } from '../build.ts';
import { VERSION, seedClockMs } from '../config.ts';
import { type Db, type Param, all, get, makeId, nextCounter, run, transaction } from '../db.ts';
import { invalid, notFound } from '../errors.ts';
import { type App, type Deps, type Role, body, errors, json, likePattern, requireAuth, requireRole, secured } from '../http.ts';
import {
  type OrderLine, type Product, type Task, AuditListSchema, HealthSchema, IdParam, ProductListSchema, ProductQuerySchema,
  RatesSchema, ReportStatusSchema, SalesReportSchema, TaskCreateSchema, TaskListSchema, TaskReorderSchema, TaskSchema,
  TaskUpdateSchema, UserListSchema, VersionSchema, WeatherSchema,
} from '../schemas.ts';

interface ProductRow { id: string; sku: string; name: string; category: string; price: number; stock: number; active: number }
const toProduct = (r: ProductRow): Product => ({ ...r, active: r.active === 1 });

interface TaskRow { id: string; title: string; col: Task['column']; position: number; assignee_id: string | null; due_date: string | null }
const toTask = (r: TaskRow): Task => ({
  id: r.id, title: r.title, column: r.col, position: r.position, assigneeId: r.assignee_id, dueDate: r.due_date,
});

const TASK_ORDER = `CASE col WHEN 'todo' THEN 0 WHEN 'doing' THEN 1 ELSE 2 END, position, id`;
const listTasks = (db: Db, workspaceId: string) =>
  all<TaskRow>(db, `SELECT * FROM tasks WHERE workspace_id = ? ORDER BY ${TASK_ORDER}`, workspaceId).map(toTask);

function findTask(db: Db, workspaceId: string, id: string): Task {
  const row = get<TaskRow>(db, 'SELECT * FROM tasks WHERE workspace_id = ? AND id = ?', workspaceId, id);
  if (!row) throw notFound('Task');
  return toTask(row);
}

function requireAssignee(db: Db, workspaceId: string, assigneeId: string | null | undefined): void {
  if (assigneeId && !get(db, 'SELECT 1 AS x FROM users WHERE workspace_id = ? AND id = ?', workspaceId, assigneeId)) {
    throw invalid({ assigneeId: 'User not found.' });
  }
}

/** Rewrites the positions of one column as 0, 1, 2, ... in the given order. */
function renumber(db: Db, workspaceId: string, column: string, ids: string[]): void {
  ids.forEach((id, position) => {
    run(db, 'UPDATE tasks SET col = ?, position = ? WHERE workspace_id = ? AND id = ?', column, position, workspaceId, id);
  });
}

export function registerMisc(app: App, { db, config }: Deps): void {
  app.openapi(
    createRoute({
      method: 'get', path: '/api/health', tags: ['System'], summary: 'Liveness check (no sign-in)',
      responses: { 200: json(HealthSchema, 'The server is up') },
    }),
    (c) => c.json({ status: 'ok' as const, version: VERSION }, 200),
  );

  app.openapi(
    createRoute({
      method: 'get', path: '/api/version', tags: ['System'], summary: 'Version and feature flags (no sign-in)',
      responses: { 200: json(VersionSchema, 'Version and feature flags') },
    }),
    (c) => c.json({
      version: VERSION,
      features: { testApi: config.testApi, delaySwitch: config.testApi, failSwitch: config.testApi },
    }, 200),
  );

  // ---- Products ----
  app.openapi(
    createRoute({
      method: 'get', path: '/api/products', tags: ['Products'], security: secured, summary: 'List products',
      request: { query: ProductQuerySchema },
      responses: { 200: json(ProductListSchema, 'Products in id order'), ...errors(401, 422) },
    }),
    (c) => {
      const auth = requireAuth(c);
      const query = c.req.valid('query');
      const clauses = ['workspace_id = ?'];
      const params: Param[] = [auth.workspaceId];
      const q = query.q?.trim();
      if (q) {
        clauses.push(`(name LIKE ? ESCAPE '\\' OR sku LIKE ? ESCAPE '\\')`);
        params.push(likePattern(q), likePattern(q));
      }
      if (query.category) { clauses.push('category = ?'); params.push(query.category); }
      if (query.active) { clauses.push('active = ?'); params.push(query.active === 'true' ? 1 : 0); }
      const rows = all<ProductRow>(
        db, `SELECT id, sku, name, category, price, stock, active FROM products WHERE ${clauses.join(' AND ')} ORDER BY id`, ...params,
      );
      return c.json({ items: rows.map(toProduct), total: rows.length }, 200);
    },
  );

  // ---- Tasks ----
  app.openapi(
    createRoute({
      method: 'get', path: '/api/tasks', tags: ['Tasks'], security: secured, summary: 'List tasks by column and position',
      responses: { 200: json(TaskListSchema, 'All tasks'), ...errors(401) },
    }),
    (c) => {
      const items = listTasks(db, requireAuth(c).workspaceId);
      return c.json({ items, total: items.length }, 200);
    },
  );

  app.openapi(
    createRoute({
      method: 'post', path: '/api/tasks', tags: ['Tasks'], security: secured,
      summary: 'Add a task at the end of a column (manager or admin)',
      request: { body: body(TaskCreateSchema) },
      responses: { 201: json(TaskSchema, 'The new task'), ...errors(401, 403, 422) },
    }),
    (c) => {
      const ws = requireRole(c, 'manager').workspaceId;
      const input = c.req.valid('json');
      const task = transaction(db, () => {
        requireAssignee(db, ws, input.assigneeId);
        const column = input.column ?? 'todo';
        const count = get<{ n: number }>(db, 'SELECT COUNT(*) AS n FROM tasks WHERE workspace_id = ? AND col = ?', ws, column)?.n ?? 0;
        const id = makeId('tsk', nextCounter(db, ws, 'task'));
        run(
          db, 'INSERT INTO tasks (workspace_id, id, title, col, position, assignee_id, due_date) VALUES (?, ?, ?, ?, ?, ?, ?)',
          ws, id, input.title, column, count, input.assigneeId ?? null, input.dueDate ?? null,
        );
        return findTask(db, ws, id);
      });
      return c.json(task, 201);
    },
  );

  app.openapi(
    createRoute({
      method: 'post', path: '/api/tasks/reorder', tags: ['Tasks'], security: secured,
      summary: 'Move a task to a column and position (manager or admin)',
      description: '`position` is the zero-based index in the target column; larger values mean "at the end". Returns every task.',
      request: { body: body(TaskReorderSchema) },
      responses: { 200: json(TaskListSchema, 'All tasks after the move'), ...errors(401, 403, 404, 422) },
    }),
    (c) => {
      const ws = requireRole(c, 'manager').workspaceId;
      const { id, column, position } = c.req.valid('json');
      const items = transaction(db, () => {
        const task = findTask(db, ws, id);
        const idsIn = (col: string) => listTasks(db, ws).filter((t) => t.column === col && t.id !== id).map((t) => t.id);
        const target = idsIn(column);
        target.splice(Math.min(isBuggy(c) ? position + 1 : position, target.length), 0, id);
        if (task.column !== column) renumber(db, ws, task.column, idsIn(task.column));
        renumber(db, ws, column, target);
        return listTasks(db, ws);
      });
      return c.json({ items, total: items.length }, 200);
    },
  );

  app.openapi(
    createRoute({
      method: 'put', path: '/api/tasks/{id}', tags: ['Tasks'], security: secured,
      summary: 'Edit a task (manager or admin)',
      description: 'Changes title, assignee and due date. Use `POST /api/tasks/reorder` to move it.',
      request: { params: IdParam, body: body(TaskUpdateSchema) },
      responses: { 200: json(TaskSchema, 'The updated task'), ...errors(401, 403, 404, 422) },
    }),
    (c) => {
      const ws = requireRole(c, 'manager').workspaceId;
      const { id } = c.req.valid('param');
      const input = c.req.valid('json');
      const task = transaction(db, () => {
        const current = findTask(db, ws, id);
        requireAssignee(db, ws, input.assigneeId);
        run(
          db, 'UPDATE tasks SET title = ?, assignee_id = ?, due_date = ? WHERE workspace_id = ? AND id = ?',
          input.title ?? current.title,
          input.assigneeId === undefined ? current.assigneeId : input.assigneeId,
          input.dueDate === undefined ? current.dueDate : input.dueDate,
          ws, id,
        );
        return findTask(db, ws, id);
      });
      return c.json(task, 200);
    },
  );

  // ---- Reports ----
  app.openapi(
    createRoute({
      method: 'get', path: '/api/reports/sales', tags: ['Reports'], security: secured,
      summary: 'Sales by product category. Slow on purpose (about 3 seconds)',
      responses: { 200: json(SalesReportSchema, 'Sales of placed, paid and shipped orders'), ...errors(401) },
    }),
    async (c) => {
      const ws = requireAuth(c).workspaceId;
      await sleep(config.reportDelayMs);
      const categories = new Map<string, string>();
      for (const p of all<{ id: string; category: string }>(db, 'SELECT id, category FROM products WHERE workspace_id = ? ORDER BY id', ws)) {
        categories.set(p.id, p.category);
      }
      const rows = new Map<string, { category: string; orderIds: Set<string>; units: number; revenue: number }>();
      for (const category of new Set(categories.values())) rows.set(category, { category, orderIds: new Set(), units: 0, revenue: 0 });
      const orders = all<{ id: string; lines: string }>(
        db, `SELECT id, lines FROM orders WHERE workspace_id = ? AND status IN (${isBuggy(c) ? `'placed', 'paid'` : `'placed', 'paid', 'shipped'`})`, ws,
      );
      for (const order of orders) {
        for (const line of JSON.parse(order.lines) as OrderLine[]) {
          const row = rows.get(categories.get(line.productId) ?? '');
          if (!row) continue;
          row.orderIds.add(order.id);
          row.units += line.quantity;
          row.revenue += line.lineTotal;
        }
      }
      const out = [...rows.values()].map((r) => ({ category: r.category, orders: r.orderIds.size, units: r.units, revenue: r.revenue }));
      return c.json({
        generatedAt: new Date().toISOString(),
        rows: out,
        totals: {
          orders: orders.length,
          units: out.reduce((sum, r) => sum + r.units, 0),
          revenue: out.reduce((sum, r) => sum + r.revenue, 0),
        },
      }, 200);
    },
  );

  app.openapi(
    createRoute({
      method: 'get', path: '/api/reports/status', tags: ['Reports'], security: secured,
      summary: 'Report job status for polling',
      description: 'The first call of a session starts the job: `running` for about 4 seconds, then `ready` for good. `?restart=1` starts it again.',
      request: { query: z.object({ restart: z.enum(['1', 'true']).or(z.literal('')).optional() }) },
      responses: { 200: json(ReportStatusSchema, 'Current status'), ...errors(401, 422) },
    }),
    (c) => {
      const auth = requireAuth(c);
      const now = Date.now();
      const row = get<{ report_started_at: number | null }>(db, 'SELECT report_started_at FROM sessions WHERE token_hash = ?', auth.tokenHash);
      let startedAt = row?.report_started_at ?? null;
      if (startedAt === null || c.req.valid('query').restart) {
        startedAt = now;
        run(db, 'UPDATE sessions SET report_started_at = ? WHERE token_hash = ?', startedAt, auth.tokenHash);
      }
      const readyAt = startedAt + config.reportReadyMs;
      return c.json({
        status: now >= readyAt ? ('ready' as const) : ('running' as const),
        startedAt: new Date(startedAt).toISOString(),
        readyAt: new Date(readyAt).toISOString(),
      }, 200, { 'Cache-Control': 'no-store' });
    },
  );

  // ---- Widgets: stand-ins for third-party services. Fixed data, no network. ----
  app.openapi(
    createRoute({
      method: 'get', path: '/api/widgets/rates', tags: ['Widgets'], security: secured, summary: 'Exchange rates (fixed sample data)',
      responses: { 200: json(RatesSchema, 'Rates against the base currency'), ...errors(401) },
    }),
    (c) => {
      requireAuth(c);
      return c.json({ base: 'USD', asOf: new Date(seedClockMs(config.seedDate)).toISOString(), rates: { EUR: 0.92, GBP: 0.79, JPY: 148.5, INR: 83.1 } }, 200);
    },
  );

  app.openapi(
    createRoute({
      method: 'get', path: '/api/widgets/weather', tags: ['Widgets'], security: secured, summary: 'Weather (fixed sample data)',
      responses: { 200: json(WeatherSchema, 'Weather at the warehouse'), ...errors(401) },
    }),
    (c) => {
      requireAuth(c);
      return c.json({ city: 'Northbridge', temperatureC: 18, condition: 'Cloudy', updatedAt: new Date(seedClockMs(config.seedDate)).toISOString() }, 200);
    },
  );

  // ---- Users and audit ----
  app.openapi(
    createRoute({
      method: 'get', path: '/api/users', tags: ['Users'], security: secured, summary: 'List workspace users (manager or admin)',
      responses: { 200: json(UserListSchema, 'Users in id order'), ...errors(401, 403) },
    }),
    (c) => {
      const ws = requireRole(c, 'manager').workspaceId;
      const rows = all<{ id: string; name: string; email: string; role: Role; locked: number }>(
        db, 'SELECT id, name, email, role, locked FROM users WHERE workspace_id = ? ORDER BY id', ws,
      );
      return c.json({ items: rows.map((r) => ({ ...r, locked: r.locked === 1 })), total: rows.length }, 200);
    },
  );

  app.openapi(
    createRoute({
      method: 'get', path: '/api/audit', tags: ['Users'], security: secured,
      summary: 'Audit entries of mutating calls, newest first (admin only)',
      request: { query: z.object({ limit: z.string().regex(/^[1-9]\d{0,2}$/, 'Limit must be a whole number from 1 to 999.').optional() }) },
      responses: { 200: json(AuditListSchema, 'Audit entries'), ...errors(401, 403, 422) },
    }),
    (c) => {
      const ws = requireRole(c, 'admin').workspaceId;
      const limit = Number(c.req.valid('query').limit ?? '100');
      const total = get<{ n: number }>(db, 'SELECT COUNT(*) AS n FROM audit WHERE workspace_id = ?', ws)?.n ?? 0;
      const rows = all<{ id: number; at: string; user_id: string | null; method: string; path: string; status: number }>(
        db, 'SELECT id, at, user_id, method, path, status FROM audit WHERE workspace_id = ? ORDER BY id DESC LIMIT ?', ws, limit,
      );
      return c.json({
        items: rows.map((r) => ({ id: r.id, at: r.at, userId: r.user_id, method: r.method, path: r.path, status: r.status })),
        total,
      }, 200);
    },
  );
}
