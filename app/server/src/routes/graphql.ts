import { z } from '@hono/zod-openapi';
import { GraphQLError, buildSchema, graphql } from 'graphql';
import { type Db, type Param, all, get, run } from '../db.ts';
import type { App, Auth, Deps } from '../http.ts';
import { likePattern, secured } from '../http.ts';
import type { CUSTOMER_STATUSES } from '../schemas.ts';

// A small GraphQL endpoint over the same data as the REST API: POST /api/graphql with
// { query, variables?, operationName? }. Like most GraphQL servers it answers 200 with an `errors`
// list when a query is invalid or a resolver fails; only a request without a session gets 401.

export const GRAPHQL_SDL = /* GraphQL */ `
  enum Role { admin manager viewer }
  enum CustomerStatus { active inactive lead }
  enum Tier { standard gold platinum }
  enum OrderStatus { draft placed paid shipped cancelled }

  type User { id: ID!, name: String!, email: String!, role: Role! }
  type Workspace { id: ID!, name: String! }
  type Order { id: ID!, number: String!, status: OrderStatus!, total: Int!, createdAt: String! }
  type Customer {
    id: ID!, name: String!, email: String!, phone: String!, company: String!, country: String!
    status: CustomerStatus!, tier: Tier!, createdAt: String!, updatedAt: String!, version: Int!
    "Orders of this customer, newest first."
    orders: [Order!]!
  }
  type CustomerPage { items: [Customer!]!, total: Int!, page: Int!, pageSize: Int! }
  type Product { id: ID!, sku: String!, name: String!, category: String!, price: Int!, stock: Int!, active: Boolean! }
  type Stats { customers: Int!, activeCustomers: Int!, openOrders: Int!, products: Int! }

  type Query {
    "The signed-in user."
    me: User!
    workspace: Workspace!
    "Customers sorted by name. Search looks in name, email and company. pageSize is 1 to 50."
    customers(q: String, status: CustomerStatus, tier: Tier, page: Int = 1, pageSize: Int = 10): CustomerPage!
    customer(id: ID!): Customer
    products(q: String, category: String): [Product!]!
    stats: Stats!
  }

  type Mutation {
    "Managers and admins only."
    updateCustomerStatus(id: ID!, status: CustomerStatus!): Customer!
  }
`;

const schema = buildSchema(GRAPHQL_SDL);

interface CustomerRow {
  id: string; name: string; email: string; phone: string; company: string; country: string; status: string;
  tier: string; created_at: string; updated_at: string; version: number;
}

const fail = (message: string, code: string) => new GraphQLError(message, { extensions: { code } });

function customerOut(db: Db, workspaceId: string, r: CustomerRow) {
  return {
    id: r.id, name: r.name, email: r.email, phone: r.phone, company: r.company, country: r.country, status: r.status,
    tier: r.tier, createdAt: r.created_at, updatedAt: r.updated_at, version: r.version,
    orders: () =>
      all<{ id: string; number: string; status: string; total: number; created_at: string }>(
        db, 'SELECT id, number, status, total, created_at FROM orders WHERE workspace_id = ? AND customer_id = ? ORDER BY created_at DESC, id DESC',
        workspaceId, r.id,
      ).map((o) => ({ id: o.id, number: o.number, status: o.status, total: o.total, createdAt: o.created_at })),
  };
}

function rootFor(db: Db, auth: Auth) {
  const ws = auth.workspaceId;
  const count = (sql: string, ...params: Param[]) => get<{ n: number }>(db, sql, ...params)?.n ?? 0;
  return {
    me: () => ({ id: auth.user.id, name: auth.user.name, email: auth.user.email, role: auth.user.role }),
    workspace: () => ({ id: ws, name: auth.workspaceName }),
    customers: (args: { q?: string | null; status?: string | null; tier?: string | null; page: number; pageSize: number }) => {
      if (args.page < 1) throw fail('page must be 1 or more.', 'BAD_USER_INPUT');
      if (args.pageSize < 1 || args.pageSize > 50) throw fail('pageSize must be between 1 and 50.', 'BAD_USER_INPUT');
      const clauses = ['workspace_id = ?'];
      const params: Param[] = [ws];
      const q = args.q?.trim();
      if (q) {
        clauses.push(`(name LIKE ? ESCAPE '\\' OR email LIKE ? ESCAPE '\\' OR company LIKE ? ESCAPE '\\')`);
        params.push(likePattern(q), likePattern(q), likePattern(q));
      }
      if (args.status) { clauses.push('status = ?'); params.push(args.status); }
      if (args.tier) { clauses.push('tier = ?'); params.push(args.tier); }
      const where = clauses.join(' AND ');
      const total = count(`SELECT COUNT(*) AS n FROM customers WHERE ${where}`, ...params);
      const rows = all<CustomerRow>(
        db, `SELECT * FROM customers WHERE ${where} ORDER BY name COLLATE NOCASE, id LIMIT ? OFFSET ?`,
        ...params, args.pageSize, (args.page - 1) * args.pageSize,
      );
      return { items: rows.map((r) => customerOut(db, ws, r)), total, page: args.page, pageSize: args.pageSize };
    },
    customer: ({ id }: { id: string }) => {
      const row = get<CustomerRow>(db, 'SELECT * FROM customers WHERE workspace_id = ? AND id = ?', ws, id);
      return row ? customerOut(db, ws, row) : null;
    },
    products: ({ q, category }: { q?: string | null; category?: string | null }) => {
      const clauses = ['workspace_id = ?'];
      const params: Param[] = [ws];
      if (q?.trim()) {
        clauses.push(`(name LIKE ? ESCAPE '\\' OR sku LIKE ? ESCAPE '\\')`);
        params.push(likePattern(q.trim()), likePattern(q.trim()));
      }
      if (category) { clauses.push('category = ?'); params.push(category); }
      return all<{ id: string; sku: string; name: string; category: string; price: number; stock: number; active: number }>(
        db, `SELECT id, sku, name, category, price, stock, active FROM products WHERE ${clauses.join(' AND ')} ORDER BY id`, ...params,
      ).map((p) => ({ ...p, active: p.active === 1 }));
    },
    stats: () => ({
      customers: count('SELECT COUNT(*) AS n FROM customers WHERE workspace_id = ?', ws),
      activeCustomers: count(`SELECT COUNT(*) AS n FROM customers WHERE workspace_id = ? AND status = 'active'`, ws),
      openOrders: count(`SELECT COUNT(*) AS n FROM orders WHERE workspace_id = ? AND status IN ('placed', 'paid')`, ws),
      products: count('SELECT COUNT(*) AS n FROM products WHERE workspace_id = ?', ws),
    }),
    updateCustomerStatus: ({ id, status }: { id: string; status: (typeof CUSTOMER_STATUSES)[number] }) => {
      if (auth.user.role === 'viewer') throw fail('Your role does not allow this action.', 'FORBIDDEN');
      const changed = run(
        db, 'UPDATE customers SET status = ?, updated_at = ?, version = version + 1 WHERE workspace_id = ? AND id = ?',
        status, new Date().toISOString(), ws, id,
      );
      if (changed === 0) throw fail('Customer not found.', 'NOT_FOUND');
      const row = get<CustomerRow>(db, 'SELECT * FROM customers WHERE workspace_id = ? AND id = ?', ws, id);
      if (!row) throw fail('Customer not found.', 'NOT_FOUND');
      return customerOut(db, ws, row);
    },
  };
}

const GraphqlRequestSchema = z
  .object({
    query: z.string().openapi({ example: 'query Customers { customers(pageSize: 3) { total items { id name } } }' }),
    variables: z.record(z.string(), z.unknown()).nullable().optional(),
    operationName: z.string().nullable().optional().openapi({ example: 'Customers' }),
  })
  .openapi('GraphqlRequest');
const GraphqlResponseSchema = z
  .object({
    data: z.record(z.string(), z.unknown()).nullable().optional(),
    errors: z
      .array(z.object({ message: z.string(), extensions: z.record(z.string(), z.unknown()).optional() }).passthrough())
      .optional(),
  })
  .openapi('GraphqlResponse');

const errorsOnly = (message: string, code: string) => ({ errors: [{ message, extensions: { code } }] });

export function registerGraphql(app: App, { db }: Deps): void {
  // Documented here, but the body is checked in the handler, not by the schema hook, so that errors keep the
  // GraphQL shape ({ errors: [...] }) instead of the REST error shape.
  app.openAPIRegistry.registerPath({
    method: 'post', path: '/api/graphql', tags: ['GraphQL'], security: secured,
    summary: 'GraphQL over the same data (customers, orders, products, stats)',
    description:
      'Send `{ query, variables?, operationName? }`. An invalid query or a failed resolver still answers **200** ' +
      'with an `errors` list, so check the body, not only the status. The schema in SDL is at `GET /api/graphql/schema`.',
    request: { body: { required: true, content: { 'application/json': { schema: GraphqlRequestSchema } } } },
    responses: {
      200: { description: 'A GraphQL result: `data`, `errors` or both', content: { 'application/json': { schema: GraphqlResponseSchema } } },
      400: { description: 'The body is not a GraphQL request', content: { 'application/json': { schema: GraphqlResponseSchema } } },
      401: { description: 'Not signed in', content: { 'application/json': { schema: GraphqlResponseSchema } } },
    },
  });
  app.post('/api/graphql', async (c) => {
    const auth = c.get('auth');
    if (!auth) return c.json(errorsOnly('Sign in to continue.', 'UNAUTHENTICATED'), 401);
    let input: unknown;
    try {
      input = await c.req.json();
    } catch {
      return c.json(errorsOnly('The body must be JSON.', 'BAD_REQUEST'), 400);
    }
    const parsed = GraphqlRequestSchema.safeParse(input);
    if (!parsed.success) {
      return c.json(errorsOnly('Send a JSON object with a "query" string.', 'BAD_REQUEST'), 400);
    }
    const result = await graphql({
      schema,
      source: parsed.data.query,
      rootValue: rootFor(db, auth),
      variableValues: parsed.data.variables ?? undefined,
      operationName: parsed.data.operationName ?? undefined,
    });
    return c.json(JSON.parse(JSON.stringify(result)) as z.infer<typeof GraphqlResponseSchema>, 200);
  });

  app.get('/api/graphql/schema', (c) => c.text(GRAPHQL_SDL.replace(/^ {2}/gm, '').trim() + '\n'));
}
