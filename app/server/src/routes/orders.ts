import { createRoute, z } from '@hono/zod-openapi';
import { isBuggy } from '../build.ts';
import { type Db, type Param, all, get, makeId, nextCounter, run, transaction } from '../db.ts';
import { type Fields, ApiError, invalid, notFound } from '../errors.ts';
import {
  type App, type Deps, attachmentDisposition, body, checkIfMatch, errors, etag, json, likePattern, requireAuth,
  requireRole, secured,
} from '../http.ts';
import { invoiceHtml, invoicePdf } from '../invoice.ts';
import {
  type Order, type OrderLine, IdParam, OrderCreateSchema, OrderListSchema, OrderQuerySchema, OrderSchema,
  OrderStatusSchema, OrderUpdateSchema,
} from '../schemas.ts';

interface OrderRow {
  id: string; number: string; customer_id: string; customer_name: string | null; status: Order['status']; lines: string;
  subtotal: number; discount_percent: number; total: number; due_date: string | null; ship_after: string | null;
  priority: Order['priority']; gift_wrap: number; note: string; cancel_reason: string | null;
  created_at: string; updated_at: string; version: number;
}

const SELECT = `SELECT o.*, c.name AS customer_name FROM orders o
  LEFT JOIN customers c ON c.workspace_id = o.workspace_id AND c.id = o.customer_id`;

const toOrder = (r: OrderRow): Order => ({
  id: r.id, number: r.number, customerId: r.customer_id, customerName: r.customer_name ?? '', status: r.status,
  lines: JSON.parse(r.lines) as OrderLine[], subtotal: r.subtotal, discountPercent: r.discount_percent, total: r.total,
  dueDate: r.due_date, shipAfter: r.ship_after, priority: r.priority, giftWrap: r.gift_wrap === 1, note: r.note,
  cancelReason: r.cancel_reason, createdAt: r.created_at, updatedAt: r.updated_at, version: r.version,
});

export function findOrder(db: Db, workspaceId: string, id: string): Order {
  const row = get<OrderRow>(db, `${SELECT} WHERE o.workspace_id = ? AND o.id = ?`, workspaceId, id);
  if (!row) throw notFound('Order');
  return toOrder(row);
}

/** Legal moves. Anything else is a 409. */
export const TRANSITIONS: Record<Order['status'], Order['status'][]> = {
  draft: ['placed', 'cancelled'],
  placed: ['paid', 'cancelled'],
  paid: ['shipped', 'cancelled'],
  shipped: [],
  cancelled: [],
};

/** Prices come from the products table, never from the client. */
function priceLines(db: Db, workspaceId: string, lines: { productId: string; quantity: number }[], buggy = false): OrderLine[] {
  const fields: Fields = {};
  const priced = lines.map((line, i) => {
    const product = get<{ id: string; name: string; sku: string; price: number }>(
      db, 'SELECT id, name, sku, price FROM products WHERE workspace_id = ? AND id = ?', workspaceId, line.productId,
    );
    if (!product) {
      fields[`lines.${i}.productId`] = 'Product not found.';
      return null;
    }
    return {
      productId: product.id, productName: product.name, sku: product.sku, quantity: line.quantity,
      unitPrice: product.price, lineTotal: buggy ? product.price : product.price * line.quantity,
    };
  });
  if (Object.keys(fields).length > 0) throw invalid(fields);
  return priced.filter((line): line is OrderLine => line !== null);
}

const totals = (lines: OrderLine[], discountPercent: number) => {
  const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  return { subtotal, total: Math.round((subtotal * (100 - discountPercent)) / 100) };
};

function requireCustomer(db: Db, workspaceId: string, customerId: string): void {
  if (!get(db, 'SELECT 1 AS x FROM customers WHERE workspace_id = ? AND id = ?', workspaceId, customerId)) {
    throw invalid({ customerId: 'Customer not found.' });
  }
}

const tags = ['Orders'];

export function registerOrders(app: App, { db }: Deps): void {
  app.openapi(
    createRoute({
      method: 'get', path: '/api/orders', tags, security: secured,
      summary: 'List orders, newest first',
      request: { query: OrderQuerySchema },
      responses: { 200: json(OrderListSchema, 'Orders; `total` counts all matches, also when `limit` is set'), ...errors(401, 422) },
    }),
    (c) => {
      const auth = requireAuth(c);
      const query = c.req.valid('query');
      const clauses = ['o.workspace_id = ?'];
      const params: Param[] = [auth.workspaceId];
      if (query.status === 'placed' && isBuggy(c)) clauses.push(`o.status IN ('placed', 'paid')`);
      else if (query.status) { clauses.push('o.status = ?'); params.push(query.status); }
      if (query.priority) { clauses.push('o.priority = ?'); params.push(query.priority); }
      if (query.customerId) { clauses.push('o.customer_id = ?'); params.push(query.customerId); }
      const q = query.q?.trim();
      if (q) {
        clauses.push(`(o.number LIKE ? ESCAPE '\\' OR c.name LIKE ? ESCAPE '\\')`);
        params.push(likePattern(q), likePattern(q));
      }
      const rows = all<OrderRow>(db, `${SELECT} WHERE ${clauses.join(' AND ')} ORDER BY o.created_at DESC, o.id DESC`, ...params);
      const limit = query.limit ? Number(query.limit) : rows.length;
      return c.json({ items: rows.slice(0, limit).map(toOrder), total: rows.length }, 200);
    },
  );

  app.openapi(
    createRoute({
      method: 'post', path: '/api/orders', tags, security: secured,
      summary: 'Create an order (manager or admin)',
      description: 'The server takes unit prices from the products and computes subtotal and total. Status is `draft` unless you send `placed`.',
      request: { body: body(OrderCreateSchema) },
      responses: { 201: json(OrderSchema, 'The new order'), ...errors(401, 403, 422) },
    }),
    (c) => {
      const auth = requireRole(c, 'manager');
      const ws = auth.workspaceId;
      const input = c.req.valid('json');
      const order = transaction(db, () => {
        requireCustomer(db, ws, input.customerId);
        const lines = priceLines(db, ws, input.lines, isBuggy(c));
        const discount = input.discountPercent ?? 0;
        const { subtotal, total } = totals(lines, discount);
        const n = nextCounter(db, ws, 'order');
        const id = makeId('ord', n);
        const now = new Date().toISOString();
        run(
          db,
          `INSERT INTO orders (workspace_id, id, number, customer_id, status, lines, subtotal, discount_percent, total,
             due_date, ship_after, priority, gift_wrap, note, cancel_reason, created_at, updated_at, version)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?, 1)`,
          ws, id, `ORD-${1000 + n}`, input.customerId, input.status ?? 'draft', JSON.stringify(lines), subtotal, discount, total,
          input.dueDate ?? null, input.shipAfter ?? null, input.priority ?? 'normal', input.giftWrap ? 1 : 0, input.note ?? '', now, now,
        );
        return findOrder(db, ws, id);
      });
      return c.json(order, 201, { ETag: etag(order.version), Location: `/api/orders/${order.id}` });
    },
  );

  app.openapi(
    createRoute({
      method: 'get', path: '/api/orders/{id}', tags, security: secured,
      summary: 'Get one order; the ETag header carries its version',
      request: { params: IdParam },
      responses: { 200: json(OrderSchema, 'The order'), ...errors(401, 404) },
    }),
    (c) => {
      const auth = requireAuth(c);
      const order = findOrder(db, auth.workspaceId, c.req.valid('param').id);
      return c.json(order, 200, { ETag: etag(order.version) });
    },
  );

  app.openapi(
    createRoute({
      method: 'put', path: '/api/orders/{id}', tags, security: secured,
      summary: 'Update an order (manager or admin)',
      description: 'Only the fields you send are changed. Shipped and cancelled orders cannot be edited (409). Status changes go through `POST /api/orders/{id}/status`.',
      request: {
        params: IdParam,
        headers: z.object({ 'if-match': z.string().optional().openapi({ example: '"1"' }) }),
        body: body(OrderUpdateSchema),
      },
      responses: { 200: json(OrderSchema, 'The updated order'), ...errors(401, 403, 404, 409, 412, 422) },
    }),
    (c) => {
      const auth = requireRole(c, 'manager');
      const ws = auth.workspaceId;
      const { id } = c.req.valid('param');
      const input = c.req.valid('json');
      const order = transaction(db, () => {
        const current = findOrder(db, ws, id);
        checkIfMatch(c.req.header('if-match'), current.version, 'order');
        if (current.status === 'shipped' || current.status === 'cancelled') {
          throw new ApiError(409, 'order_locked', `A ${current.status} order cannot be edited.`);
        }
        if (input.customerId !== undefined) requireCustomer(db, ws, input.customerId);
        const lines = input.lines ? priceLines(db, ws, input.lines, isBuggy(c)) : current.lines;
        const discount = input.discountPercent ?? current.discountPercent;
        const { subtotal, total } = totals(lines, discount);
        run(
          db,
          `UPDATE orders SET customer_id = ?, lines = ?, subtotal = ?, discount_percent = ?, total = ?, due_date = ?,
             ship_after = ?, priority = ?, gift_wrap = ?, note = ?, updated_at = ?, version = version + 1
           WHERE workspace_id = ? AND id = ?`,
          input.customerId ?? current.customerId, JSON.stringify(lines), subtotal, discount, total,
          input.dueDate === undefined ? current.dueDate : input.dueDate,
          input.shipAfter === undefined ? current.shipAfter : input.shipAfter,
          input.priority ?? current.priority, (input.giftWrap ?? current.giftWrap) ? 1 : 0, input.note ?? current.note,
          new Date().toISOString(), ws, id,
        );
        return findOrder(db, ws, id);
      });
      return c.json(order, 200, { ETag: etag(order.version) });
    },
  );

  app.openapi(
    createRoute({
      method: 'post', path: '/api/orders/{id}/status', tags, security: secured,
      summary: 'Move an order to another status (manager or admin)',
      description: 'Legal moves: draft to placed or cancelled; placed to paid or cancelled; paid to shipped or cancelled. Anything else is 409. `reason` is stored when cancelling.',
      request: { params: IdParam, body: body(OrderStatusSchema) },
      responses: { 200: json(OrderSchema, 'The order in its new status'), ...errors(401, 403, 404, 409, 422) },
    }),
    (c) => {
      const auth = requireRole(c, 'manager');
      const ws = auth.workspaceId;
      const { id } = c.req.valid('param');
      const { status, reason } = c.req.valid('json');
      const order = transaction(db, () => {
        const current = findOrder(db, ws, id);
        const shippedCancel = isBuggy(c) && current.status === 'shipped' && status === 'cancelled';
        if (!shippedCancel && !TRANSITIONS[current.status].includes(status)) {
          throw new ApiError(409, 'illegal_status_transition', `An order cannot move from ${current.status} to ${status}.`);
        }
        run(
          db,
          'UPDATE orders SET status = ?, cancel_reason = ?, updated_at = ?, version = version + 1 WHERE workspace_id = ? AND id = ?',
          status, status === 'cancelled' ? (reason ?? '') : null, new Date().toISOString(), ws, id,
        );
        return findOrder(db, ws, id);
      });
      return c.json(order, 200, { ETag: etag(order.version) });
    },
  );

  app.openapi(
    createRoute({
      method: 'get', path: '/api/orders/{id}/invoice', tags, security: secured,
      summary: 'The invoice as an HTML page',
      request: { params: IdParam },
      responses: { 200: { description: 'HTML page', content: { 'text/html': { schema: z.string() } } }, ...errors(401, 404) },
    }),
    (c) => {
      const auth = requireAuth(c);
      const order = findOrder(db, auth.workspaceId, c.req.valid('param').id);
      return c.body(invoiceHtml(order, auth.workspaceName), 200, {
        'Content-Type': 'text/html; charset=utf-8',
        'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'",
        'Cache-Control': 'no-store',
      });
    },
  );

  app.openapi(
    createRoute({
      method: 'get', path: '/api/orders/{id}/invoice.pdf', tags, security: secured,
      summary: 'The invoice as a PDF download',
      request: { params: IdParam },
      responses: {
        200: { description: 'PDF file', content: { 'application/pdf': { schema: z.string().openapi({ format: 'binary' }) } } },
        ...errors(401, 404),
      },
    }),
    (c) => {
      const auth = requireAuth(c);
      const order = findOrder(db, auth.workspaceId, c.req.valid('param').id);
      const pdf = invoicePdf(order, auth.workspaceName);
      return c.body(new Uint8Array(pdf).buffer, 200, {
        'Content-Type': 'application/pdf',
        'Content-Length': String(pdf.byteLength),
        'Content-Disposition': attachmentDisposition(`invoice-${order.number}.pdf`),
        'Cache-Control': 'no-store',
      });
    },
  );
}
