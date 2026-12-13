import { createRoute, z } from '@hono/zod-openapi';
import { isBuggy } from '../build.ts';
import { MAX_FILE_BYTES, MAX_FILES } from '../config.ts';
import { type Db, type Param, all, get, makeId, nextCounter, run, transaction } from '../db.ts';
import { ApiError, invalid, notFound } from '../errors.ts';
import {
  type App, type Deps, attachmentDisposition, body, checkIfMatch, errors, etag, json, likePattern, requireAuth,
  requireRole, secured,
} from '../http.ts';
import {
  type Attachment, type Customer, type CustomerQuery, AttachmentListSchema, AttachmentParams, BulkResultSchema,
  BulkSchema, CustomerCreateSchema, CustomerListSchema, CustomerQuerySchema, CustomerSchema, CustomerUpdateSchema,
  IdParam, OkSchema,
} from '../schemas.ts';

interface CustomerRow {
  id: string; name: string; email: string; phone: string; company: string; country: string;
  status: Customer['status']; tier: Customer['tier']; notes: string; newsletter: number;
  created_at: string; updated_at: string; version: number;
}

const toCustomer = (r: CustomerRow): Customer => ({
  id: r.id, name: r.name, email: r.email, phone: r.phone, company: r.company, country: r.country,
  status: r.status, tier: r.tier, notes: r.notes, newsletter: r.newsletter === 1,
  createdAt: r.created_at, updatedAt: r.updated_at, version: r.version,
});

interface AttachmentRow {
  id: string; customer_id: string; file_name: string; size: number; mime_type: string; uploaded_at: string;
}
const ATTACHMENT_COLUMNS = 'id, customer_id, file_name, size, mime_type, uploaded_at';
const toAttachment = (r: AttachmentRow): Attachment => ({
  id: r.id, customerId: r.customer_id, fileName: r.file_name, size: r.size, mimeType: r.mime_type, uploadedAt: r.uploaded_at,
});

const SORT_COLUMNS = { name: 'name', company: 'company', createdAt: 'created_at', status: 'status' } as const;

/** WHERE clause shared by the list and the CSV export. Always scoped to the workspace. */
function customerFilter(workspaceId: string, query: CustomerQuery, buggy = false): { where: string; params: Param[]; orderBy: string } {
  const clauses = ['workspace_id = ?'];
  const params: Param[] = [workspaceId];
  const q = query.q?.trim();
  if (q) {
    const pattern = likePattern(q);
    if (buggy) {
      clauses.push(`(name LIKE ? ESCAPE '\\' OR company LIKE ? ESCAPE '\\')`);
      params.push(pattern, pattern);
    } else {
      clauses.push(`(name LIKE ? ESCAPE '\\' OR email LIKE ? ESCAPE '\\' OR company LIKE ? ESCAPE '\\')`);
      params.push(pattern, pattern, pattern);
    }
  }
  if (query.status) { clauses.push('status = ?'); params.push(query.status); }
  if (query.tier) { clauses.push('tier = ?'); params.push(query.tier); }
  if (query.country) { clauses.push('country = ?'); params.push(query.country.toUpperCase()); }
  const column = SORT_COLUMNS[query.sort ?? 'name'];
  const direction = query.order === 'desc' && !(buggy && column === 'name') ? 'DESC' : 'ASC';
  return { where: clauses.join(' AND '), params, orderBy: `${column} COLLATE NOCASE ${direction}, id ASC` };
}

function findCustomer(db: Db, workspaceId: string, id: string): CustomerRow {
  const row = get<CustomerRow>(db, 'SELECT * FROM customers WHERE workspace_id = ? AND id = ?', workspaceId, id);
  if (!row) throw notFound('Customer');
  return row;
}

const hasOpenOrders = (db: Db, workspaceId: string, id: string) =>
  Boolean(get(db, `SELECT 1 AS x FROM orders WHERE workspace_id = ? AND customer_id = ? AND status <> 'cancelled' LIMIT 1`, workspaceId, id));

function removeCustomer(db: Db, workspaceId: string, id: string): void {
  run(db, 'DELETE FROM attachments WHERE workspace_id = ? AND customer_id = ?', workspaceId, id);
  run(db, 'DELETE FROM orders WHERE workspace_id = ? AND customer_id = ?', workspaceId, id);
  run(db, 'DELETE FROM customers WHERE workspace_id = ? AND id = ?', workspaceId, id);
}

const duplicateEmail = () =>
  new ApiError(409, 'duplicate_email', 'A customer with this email already exists.', {
    email: 'A customer with this email already exists.',
  });

/** Stops spreadsheet programs from running a cell as a formula; phone numbers stay as they are. */
function csvCell(value: string): string {
  const risky = /^[=@\t\r]/.test(value) || (/^[+-]/.test(value) && !/^[+-][\d\s().-]*$/.test(value));
  const safe = risky ? `'${value}` : value;
  return /[",\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

function cleanFileName(name: string): string {
  const base = name.split(/[\\/]/).pop() ?? '';
  // eslint-disable-next-line no-control-regex
  const cleaned = base.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 200);
  return cleaned === '' || cleaned === '.' || cleaned === '..' ? 'file' : cleaned;
}

const tags = ['Customers'];
const fileTags = ['Attachments'];

export function registerCustomers(app: App, { db }: Deps): void {
  app.openapi(
    createRoute({
      method: 'get', path: '/api/customers', tags, security: secured,
      summary: 'List customers with paging, sorting, search and filters',
      request: { query: CustomerQuerySchema },
      responses: { 200: json(CustomerListSchema, 'One page of customers'), ...errors(401, 422) },
    }),
    (c) => {
      const auth = requireAuth(c);
      const query = c.req.valid('query');
      const page = Number(query.page ?? '1');
      const pageSize = Number(query.pageSize ?? '10');
      const { where, params, orderBy } = customerFilter(auth.workspaceId, query, isBuggy(c));
      const count = get<{ n: number }>(db, `SELECT COUNT(*) AS n FROM customers WHERE ${where}`, ...params)?.n ?? 0;
      const total = isBuggy(c) && count > 0 ? count - 1 : count;
      const rows = all<CustomerRow>(
        db, `SELECT * FROM customers WHERE ${where} ORDER BY ${orderBy} LIMIT ? OFFSET ?`,
        ...params, pageSize, (page - 1) * pageSize,
      );
      return c.json({ items: rows.map(toCustomer), page, pageSize, total }, 200);
    },
  );

  app.openapi(
    createRoute({
      method: 'get', path: '/api/customers/export.csv', tags, security: secured,
      summary: 'Download the filtered customers as CSV (all pages)',
      request: { query: CustomerQuerySchema },
      responses: {
        200: { description: 'CSV file', content: { 'text/csv': { schema: z.string() } } },
        ...errors(401, 422),
      },
    }),
    (c) => {
      const auth = requireAuth(c);
      const { where, params, orderBy } = customerFilter(auth.workspaceId, c.req.valid('query'));
      const rows = all<CustomerRow>(db, `SELECT * FROM customers WHERE ${where} ORDER BY ${orderBy}`, ...params);
      const lines = ['id,name,email,phone,company,country,status,tier,createdAt'];
      for (const r of rows) {
        lines.push([r.id, r.name, r.email, r.phone, r.company, r.country, r.status, r.tier, r.created_at].map(csvCell).join(','));
      }
      return c.body(`${lines.join('\r\n')}\r\n`, 200, {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="customers.csv"',
        'Cache-Control': 'no-store',
      });
    },
  );

  app.openapi(
    createRoute({
      method: 'post', path: '/api/customers/bulk', tags, security: secured,
      summary: 'Activate, deactivate or delete several customers',
      description: 'Activate and deactivate need manager or admin. Delete needs admin and skips customers with open orders.',
      request: { body: body(BulkSchema) },
      responses: { 200: json(BulkResultSchema, 'What was changed and what was skipped'), ...errors(401, 403, 422) },
    }),
    (c) => {
      const { ids, action } = c.req.valid('json');
      const auth = requireRole(c, action === 'delete' ? 'admin' : 'manager');
      const ws = auth.workspaceId;
      const result = transaction(db, () => {
        const affected: string[] = [];
        const skipped: { id: string; reason: 'not_found' | 'has_open_orders' }[] = [];
        const now = new Date().toISOString();
        for (const id of [...new Set(ids)]) {
          if (!get(db, 'SELECT 1 AS x FROM customers WHERE workspace_id = ? AND id = ?', ws, id)) {
            skipped.push({ id, reason: 'not_found' });
          } else if (action === 'delete') {
            if (hasOpenOrders(db, ws, id)) skipped.push({ id, reason: 'has_open_orders' });
            else { removeCustomer(db, ws, id); affected.push(id); }
          } else {
            run(
              db, 'UPDATE customers SET status = ?, updated_at = ?, version = version + 1 WHERE workspace_id = ? AND id = ?',
              action === 'activate' ? 'active' : 'inactive', now, ws, id,
            );
            affected.push(id);
          }
        }
        return { action, affected, skipped };
      });
      return c.json(result, 200);
    },
  );

  app.openapi(
    createRoute({
      method: 'post', path: '/api/customers', tags, security: secured,
      summary: 'Create a customer (manager or admin)',
      request: { body: body(CustomerCreateSchema) },
      responses: { 201: json(CustomerSchema, 'The new customer'), ...errors(401, 403, 409, 422) },
    }),
    (c) => {
      const auth = requireRole(c, 'manager');
      const input = c.req.valid('json');
      const ws = auth.workspaceId;
      const customer = transaction(db, () => {
        if (!isBuggy(c) && get(db, 'SELECT 1 AS x FROM customers WHERE workspace_id = ? AND email = ?', ws, input.email)) throw duplicateEmail();
        const id = makeId('cus', nextCounter(db, ws, 'customer'));
        const now = new Date().toISOString();
        run(
          db,
          `INSERT INTO customers (workspace_id, id, name, email, phone, company, country, status, tier, notes, newsletter,
             created_at, updated_at, version) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
          ws, id, input.name, input.email, input.phone ?? '', input.company ?? '', input.country ?? 'US',
          input.status ?? 'active', input.tier ?? 'standard', input.notes ?? '', input.newsletter ? 1 : 0, now, now,
        );
        return toCustomer(findCustomer(db, ws, id));
      });
      return c.json(customer, 201, { ETag: etag(customer.version), Location: `/api/customers/${customer.id}` });
    },
  );

  app.openapi(
    createRoute({
      method: 'get', path: '/api/customers/{id}', tags, security: secured,
      summary: 'Get one customer; the ETag header carries its version',
      request: { params: IdParam },
      responses: { 200: json(CustomerSchema, 'The customer'), ...errors(401, 404) },
    }),
    (c) => {
      const auth = requireAuth(c);
      const customer = toCustomer(findCustomer(db, auth.workspaceId, c.req.valid('param').id));
      return c.json(customer, 200, { ETag: etag(customer.version) });
    },
  );

  app.openapi(
    createRoute({
      method: 'put', path: '/api/customers/{id}', tags, security: secured,
      summary: 'Update a customer (manager or admin)',
      description: 'Only the fields you send are changed. Send `If-Match` with the ETag to get 412 when the customer changed.',
      request: {
        params: IdParam,
        headers: z.object({ 'if-match': z.string().optional().openapi({ example: '"1"' }) }),
        body: body(CustomerUpdateSchema),
      },
      responses: { 200: json(CustomerSchema, 'The updated customer'), ...errors(401, 403, 404, 409, 412, 422) },
    }),
    (c) => {
      const auth = requireRole(c, 'manager');
      const ws = auth.workspaceId;
      const { id } = c.req.valid('param');
      const input = c.req.valid('json');
      const customer = transaction(db, () => {
        const current = toCustomer(findCustomer(db, ws, id));
        checkIfMatch(c.req.header('if-match'), current.version, 'customer');
        const next = { ...current, ...input };
        if (isBuggy(c)) next.email = current.email;
        if (next.email !== current.email
          && get(db, 'SELECT 1 AS x FROM customers WHERE workspace_id = ? AND email = ? AND id <> ?', ws, next.email, id)) {
          throw duplicateEmail();
        }
        run(
          db,
          `UPDATE customers SET name = ?, email = ?, phone = ?, company = ?, country = ?, status = ?, tier = ?, notes = ?,
             newsletter = ?, updated_at = ?, version = version + 1 WHERE workspace_id = ? AND id = ?`,
          next.name, next.email, next.phone, next.company, next.country, next.status, next.tier, next.notes,
          next.newsletter ? 1 : 0, new Date().toISOString(), ws, id,
        );
        return toCustomer(findCustomer(db, ws, id));
      });
      return c.json(customer, 200, { ETag: etag(customer.version) });
    },
  );

  app.openapi(
    createRoute({
      method: 'delete', path: '/api/customers/{id}', tags, security: secured,
      summary: 'Delete a customer (admin only)',
      description: 'Returns 409 while the customer has orders that are not cancelled. Cancelled orders and files go with it.',
      request: { params: IdParam },
      responses: { 200: json(OkSchema, 'Deleted'), ...errors(401, 403, 404, 409) },
    }),
    (c) => {
      const auth = isBuggy(c) ? requireAuth(c) : requireRole(c, 'admin');
      const ws = auth.workspaceId;
      const { id } = c.req.valid('param');
      transaction(db, () => {
        findCustomer(db, ws, id);
        if (hasOpenOrders(db, ws, id)) {
          throw new ApiError(409, 'customer_has_orders', 'This customer has orders that are not cancelled.');
        }
        removeCustomer(db, ws, id);
      });
      return c.json({ ok: true as const }, 200);
    },
  );

  // ---- Attachments ----

  app.openapi(
    createRoute({
      method: 'get', path: '/api/customers/{id}/attachments', tags: fileTags, security: secured,
      summary: 'List the files of a customer',
      request: { params: IdParam },
      responses: { 200: json(AttachmentListSchema, 'Files, oldest first'), ...errors(401, 404) },
    }),
    (c) => {
      const auth = requireAuth(c);
      const { id } = c.req.valid('param');
      findCustomer(db, auth.workspaceId, id);
      const rows = all<AttachmentRow>(
        db, `SELECT ${ATTACHMENT_COLUMNS} FROM attachments WHERE workspace_id = ? AND customer_id = ? ORDER BY uploaded_at, id`,
        auth.workspaceId, id,
      );
      return c.json({ items: rows.map(toAttachment), total: rows.length }, 200);
    },
  );

  app.openapi(
    createRoute({
      method: 'post', path: '/api/customers/{id}/attachments', tags: fileTags, security: secured,
      summary: 'Upload files (manager or admin)',
      description: 'Multipart form with one or more `files` parts. At most 5 files per request and 2 MB per file.',
      request: {
        params: IdParam,
        body: {
          required: true,
          content: {
            'multipart/form-data': {
              schema: z.looseObject({
                files: z.any().optional().openapi({ type: 'array', items: { type: 'string', format: 'binary' } }),
              }),
            },
          },
        },
      },
      responses: { 201: json(AttachmentListSchema, 'The stored files'), ...errors(401, 403, 404, 413, 422) },
    }),
    async (c) => {
      const auth = requireRole(c, 'manager');
      const ws = auth.workspaceId;
      const { id } = c.req.valid('param');
      findCustomer(db, ws, id);
      const form = await c.req.formData();
      const files = [...form.getAll('files'), ...form.getAll('file')].flatMap((part) => (typeof part === 'string' ? [] : [part]));
      if (files.length === 0) throw invalid({ files: 'Choose at least one file.' });
      if (files.length > MAX_FILES) {
        throw new ApiError(422, 'too_many_files', `Upload at most ${MAX_FILES} files at a time.`, {
          files: `Upload at most ${MAX_FILES} files at a time.`,
        });
      }
      const tooBig = files.find((file) => file.size > MAX_FILE_BYTES);
      if (tooBig) {
        const message = `"${cleanFileName(tooBig.name)}" is larger than 2 MB.`;
        throw new ApiError(413, 'file_too_large', message, { files: message });
      }
      const contents = await Promise.all(files.map(async (file) => new Uint8Array(await file.arrayBuffer())));
      const created = transaction(db, () =>
        files.map((file, i) => {
          const attachmentId = makeId('att', nextCounter(db, ws, 'attachment'));
          const content = contents[i] ?? new Uint8Array();
          run(
            db,
            `INSERT INTO attachments (workspace_id, id, customer_id, file_name, size, mime_type, uploaded_at, content)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            ws, attachmentId, id, cleanFileName(file.name), content.byteLength,
            /^[\w.+-]+\/[\w.+-]+$/.test(file.type) ? file.type : 'application/octet-stream', new Date().toISOString(), content,
          );
          const row = get<AttachmentRow>(db, `SELECT ${ATTACHMENT_COLUMNS} FROM attachments WHERE workspace_id = ? AND id = ?`, ws, attachmentId);
          if (!row) throw new Error('attachment insert failed');
          return toAttachment(row);
        }),
      );
      return c.json({ items: created, total: created.length }, 201);
    },
  );

  app.openapi(
    createRoute({
      method: 'get', path: '/api/customers/{id}/attachments/{attachmentId}/download', tags: fileTags, security: secured,
      summary: 'Download one file',
      request: { params: AttachmentParams },
      responses: {
        200: { description: 'The file', content: { 'application/octet-stream': { schema: z.string().openapi({ format: 'binary' }) } } },
        ...errors(401, 404),
      },
    }),
    (c) => {
      const auth = requireAuth(c);
      const { id, attachmentId } = c.req.valid('param');
      const row = get<AttachmentRow & { content: Uint8Array }>(
        db, 'SELECT * FROM attachments WHERE workspace_id = ? AND customer_id = ? AND id = ?', auth.workspaceId, id, attachmentId,
      );
      if (!row) throw notFound('Attachment');
      return c.body(new Uint8Array(row.content).buffer, 200, {
        'Content-Type': row.mime_type,
        'Content-Length': String(row.size),
        'Content-Disposition': attachmentDisposition(row.file_name),
        'Content-Security-Policy': "default-src 'none'; sandbox",
        'Cache-Control': 'no-store',
      });
    },
  );

  app.openapi(
    createRoute({
      method: 'delete', path: '/api/customers/{id}/attachments/{attachmentId}', tags: fileTags, security: secured,
      summary: 'Remove one file (manager or admin)',
      request: { params: AttachmentParams },
      responses: { 200: json(OkSchema, 'Removed'), ...errors(401, 403, 404) },
    }),
    (c) => {
      const auth = requireRole(c, 'manager');
      const { id, attachmentId } = c.req.valid('param');
      const changes = run(
        db, 'DELETE FROM attachments WHERE workspace_id = ? AND customer_id = ? AND id = ?', auth.workspaceId, id, attachmentId,
      );
      if (changes === 0) throw notFound('Attachment');
      return c.json({ ok: true as const }, 200);
    },
  );
}
