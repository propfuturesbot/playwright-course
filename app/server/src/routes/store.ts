import { createRoute } from '@hono/zod-openapi';
import {
  CATEGORY_DETAILS, STORE_DETAILS, TEST_CARD_DECLINED, TEST_CARD_OK, categoryImage, categorySlug, productImage,
} from '../catalog.ts';
import { DEMO_WORKSPACE_ID } from '../config.ts';
import { type Db, all, get, makeId, nextCounter, run, transaction } from '../db.ts';
import { type Fields, ApiError, invalid, notFound } from '../errors.ts';
import { type App, type Deps, body, errors, json } from '../http.ts';
import {
  type StoreProduct, CheckoutResultSchema, CheckoutSchema, SkuParam, StoreCategoryListSchema, StoreProductListSchema,
  StoreProductQuerySchema, StoreProductSchema,
} from '../schemas.ts';

interface ProductRow {
  id: string; sku: string; name: string; category: string; price: number; stock: number; active: number;
}

const tags = ['Store'];

/** The signed-in user's workspace, else the default "Demo Company". The store needs no sign-in. */
export function storeWorkspace(auth: { workspaceId: string } | null): string {
  return auth?.workspaceId ?? DEMO_WORKSPACE_ID;
}

const toStoreProduct = (r: ProductRow): StoreProduct => {
  const details = STORE_DETAILS[r.sku] ?? { description: '', rating: 4, reviewCount: 0 };
  return {
    id: r.id, sku: r.sku, name: r.name, category: r.category, categorySlug: categorySlug(r.category), price: r.price,
    stock: r.stock, inStock: r.stock > 0, description: details.description, rating: details.rating,
    reviewCount: details.reviewCount, image: productImage(r.sku),
  };
};

/** Active products of a workspace; the store never shows inactive ones. */
function storeProducts(db: Db, ws: string): StoreProduct[] {
  return all<ProductRow>(
    db, 'SELECT id, sku, name, category, price, stock, active FROM products WHERE workspace_id = ? AND active = 1 ORDER BY id', ws,
  ).map(toStoreProduct);
}

/** "Featured": most reviewed first, ties by id. Fixed, so the landing page and tests see the same order. */
const featuredScore = (p: StoreProduct) => p.reviewCount * p.rating;

const SORTERS: Record<string, (a: StoreProduct, b: StoreProduct) => number> = {
  featured: (a, b) => featuredScore(b) - featuredScore(a),
  'price-asc': (a, b) => a.price - b.price,
  'price-desc': (a, b) => b.price - a.price,
  rating: (a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount,
  name: (a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }),
};

export function registerStore(app: App, { db }: Deps): void {
  app.openapi(
    createRoute({
      method: 'get', path: '/api/store/products', tags,
      summary: 'Storefront catalog (public)',
      description:
        'Active products of the signed-in user\'s workspace, or of "Demo Company" without a session. ' +
        '`sort`: featured (default), price-asc, price-desc, rating, name. `page` from 1, `pageSize` 1 to 48 (default 12).',
      request: { query: StoreProductQuerySchema },
      responses: { 200: json(StoreProductListSchema, 'One page of products'), ...errors(422) },
    }),
    (c) => {
      const query = c.req.valid('query');
      const ws = storeWorkspace(c.get('auth'));
      let items = storeProducts(db, ws);
      const category = query.category?.trim().toLowerCase();
      if (category) items = items.filter((p) => p.categorySlug === category || p.category.toLowerCase() === category);
      const q = query.q?.trim().toLowerCase();
      if (q) {
        items = items.filter(
          (p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || p.description.toLowerCase().includes(q),
        );
      }
      const sorter = SORTERS[query.sort || 'featured'] ?? SORTERS.featured;
      items = [...items].sort((a, b) => sorter!(a, b) || a.id.localeCompare(b.id));
      const page = query.page ? Number(query.page) : 1;
      const pageSize = query.pageSize ? Number(query.pageSize) : 12;
      const slice = items.slice((page - 1) * pageSize, page * pageSize);
      return c.json({ items: slice, page, pageSize, total: items.length }, 200);
    },
  );

  app.openapi(
    createRoute({
      method: 'get', path: '/api/store/products/{sku}', tags,
      summary: 'One storefront product by SKU (public, any letter case)',
      request: { params: SkuParam },
      responses: { 200: json(StoreProductSchema, 'The product'), ...errors(404) },
    }),
    (c) => {
      const ws = storeWorkspace(c.get('auth'));
      const sku = c.req.valid('param').sku.toUpperCase();
      const row = get<ProductRow>(
        db, 'SELECT id, sku, name, category, price, stock, active FROM products WHERE workspace_id = ? AND sku = ? AND active = 1',
        ws, sku,
      );
      if (!row) throw notFound('Product');
      return c.json(toStoreProduct(row), 200);
    },
  );

  app.openapi(
    createRoute({
      method: 'get', path: '/api/store/categories', tags,
      summary: 'Storefront categories with their product counts (public)',
      responses: { 200: json(StoreCategoryListSchema, 'The four categories') },
    }),
    (c) => {
      const products = storeProducts(db, storeWorkspace(c.get('auth')));
      const items = Object.entries(CATEGORY_DETAILS).map(([name, details]) => ({
        name, slug: details.slug, description: details.description, image: categoryImage(details.slug),
        productCount: products.filter((p) => p.category === name).length,
      }));
      return c.json({ items, total: items.length }, 200);
    },
  );

  app.openapi(
    createRoute({
      method: 'post', path: '/api/store/checkout', tags,
      summary: 'Pay for a cart with a test card and create a paid order (public)',
      description:
        'Test cards only: `4242 4242 4242 4242` succeeds, `4000 0000 0000 0002` is declined (402 `card_declined`); ' +
        'any other number is 422. Finds or creates the customer by email in the store\'s workspace, creates an order ' +
        'with status `paid`, takes the quantities off stock and writes an audit entry. Only the last four digits of ' +
        'the card are stored. Out of stock is 409 `out_of_stock` with `fields["items.<i>.quantity"]`.',
      request: { body: body(CheckoutSchema) },
      responses: {
        201: json(CheckoutResultSchema, 'The paid order'),
        ...errors(402, 409, 422),
      },
    }),
    (c) => {
      const input = c.req.valid('json');
      const ws = storeWorkspace(c.get('auth'));
      const fields: Fields = {};

      // Card checks first: the shape is validated by the schema; here the test-card rules and the expiry date.
      const card = input.payment.cardNumber;
      if (card !== TEST_CARD_OK && card !== TEST_CARD_DECLINED) {
        fields['payment.cardNumber'] = 'Use a test card: 4242 4242 4242 4242.';
      }
      const [mm, yy] = input.payment.expiry.replace(/\s/g, '').split('/').map(Number) as [number, number];
      const now = new Date();
      const expiryEnd = Date.UTC(2000 + yy, mm, 1); // first day of the month after expiry
      if (expiryEnd <= now.getTime()) fields['payment.expiry'] = 'This card has expired.';
      input.items.forEach((item, i) => {
        if (!item.sku && !item.productId) fields[`items.${i}.sku`] = 'Give a sku or a productId.';
      });
      if (Object.keys(fields).length > 0) throw invalid(fields);
      if (card === TEST_CARD_DECLINED) {
        throw new ApiError(402, 'card_declined', 'The card was declined. Try the test card 4242 4242 4242 4242.', {
          'payment.cardNumber': 'The card was declined.',
        });
      }

      const result = transaction(db, () => {
        // Merge lines for the same product and check stock.
        const wanted = new Map<string, { row: ProductRow; quantity: number; index: number }>();
        input.items.forEach((item, i) => {
          const row = item.sku
            ? get<ProductRow>(db, 'SELECT * FROM products WHERE workspace_id = ? AND sku = ? AND active = 1', ws, item.sku.toUpperCase())
            : get<ProductRow>(db, 'SELECT * FROM products WHERE workspace_id = ? AND id = ? AND active = 1', ws, item.productId ?? '');
          if (!row) {
            fields[`items.${i}.${item.sku ? 'sku' : 'productId'}`] = 'Product not found.';
            return;
          }
          const seen = wanted.get(row.id);
          if (seen) seen.quantity += item.quantity;
          else wanted.set(row.id, { row, quantity: item.quantity, index: i });
        });
        if (Object.keys(fields).length > 0) throw invalid(fields);
        for (const { row, quantity, index } of wanted.values()) {
          if (row.stock < quantity) {
            fields[`items.${index}.quantity`] =
              row.stock === 0 ? `${row.name} is out of stock.` : `Only ${row.stock} of ${row.name} left.`;
          }
        }
        if (Object.keys(fields).length > 0) {
          throw new ApiError(409, 'out_of_stock', 'Some items are not in stock in that quantity.', fields);
        }

        // Find or create the customer by email.
        const stamp = new Date().toISOString();
        let customer = get<{ id: string }>(
          db, 'SELECT id FROM customers WHERE workspace_id = ? AND email = ?', ws, input.contact.email,
        );
        if (!customer) {
          const id = makeId('cus', nextCounter(db, ws, 'customer'));
          run(
            db,
            `INSERT INTO customers (workspace_id, id, name, email, phone, company, country, status, tier, notes, newsletter,
               created_at, updated_at, version) VALUES (?, ?, ?, ?, '', '', ?, 'active', 'standard', ?, 0, ?, ?, 1)`,
            ws, id, input.contact.name, input.contact.email, input.shipping.country, 'Created by a web store checkout.',
            stamp, stamp,
          );
          customer = { id };
        }

        const lines = [...wanted.values()].map(({ row, quantity }) => ({
          productId: row.id, productName: row.name, sku: row.sku, quantity, unitPrice: row.price,
          lineTotal: row.price * quantity,
        }));
        const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
        for (const { row, quantity } of wanted.values()) {
          run(db, 'UPDATE products SET stock = stock - ? WHERE workspace_id = ? AND id = ?', quantity, ws, row.id);
        }
        const n = nextCounter(db, ws, 'order');
        const orderId = makeId('ord', n);
        const number = `ORD-${1000 + n}`;
        const last4 = card.slice(-4);
        const { line1, city, postcode, country } = input.shipping;
        const note = `Web store order, paid by test card ending ${last4}. Ship to ${line1}, ${city} ${postcode}, ${country}.`;
        run(
          db,
          `INSERT INTO orders (workspace_id, id, number, customer_id, status, lines, subtotal, discount_percent, total,
             due_date, ship_after, priority, gift_wrap, note, cancel_reason, created_at, updated_at, version)
           VALUES (?, ?, ?, ?, 'paid', ?, ?, 0, ?, NULL, NULL, 'normal', 0, ?, NULL, ?, ?, 1)`,
          ws, orderId, number, customer.id, JSON.stringify(lines), subtotal, subtotal, note.slice(0, 500), stamp, stamp,
        );
        run(
          db, 'INSERT INTO payments (workspace_id, order_id, card_last4, amount, created_at) VALUES (?, ?, ?, ?, ?)',
          ws, orderId, last4, subtotal, stamp,
        );
        return { orderNumber: number, orderId, total: subtotal, status: 'paid' as const, cardLast4: last4, customerId: customer.id };
      });
      return c.json(result, 201, { Location: `/api/orders/${result.orderId}` });
    },
  );
}
