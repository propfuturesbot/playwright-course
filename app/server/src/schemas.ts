import { z } from '@hono/zod-openapi';

/** A required string whose "missing" message names the field. */
const text = (label: string, max: number) =>
  z
    .string({ error: (issue) => (issue.input === undefined ? `${label} is required.` : `${label} must be text.`) })
    .trim()
    .max(max, `${label} must be at most ${max} characters.`);
const requiredText = (label: string, max: number) => text(label, max).min(1, `${label} is required.`);
const dateOnly = (label: string) =>
  z
    .string({ error: `${label} must be a date (YYYY-MM-DD).` })
    .regex(/^\d{4}-\d{2}-\d{2}$/, `${label} must be a date (YYYY-MM-DD).`)
    .refine((v) => !Number.isNaN(Date.parse(`${v}T00:00:00Z`)), `${label} must be a real date.`)
    .openapi({ format: 'date', example: '2026-01-20' });
/** An optional query filter: one of `values`, or empty for "no filter". */
const filter = <const T extends readonly [string, ...string[]]>(values: T) => z.enum(values).or(z.literal('')).optional();

export const ROLES = ['admin', 'manager', 'viewer'] as const;
export const CUSTOMER_STATUSES = ['active', 'inactive', 'lead'] as const;
export const TIERS = ['standard', 'gold', 'platinum'] as const;
export const ORDER_STATUSES = ['draft', 'placed', 'paid', 'shipped', 'cancelled'] as const;
export const PRIORITIES = ['low', 'normal', 'high'] as const;
export const TASK_COLUMNS = ['todo', 'doing', 'done'] as const;

export const ErrorSchema = z
  .object({
    error: z.object({
      code: z.string().openapi({ example: 'validation_error' }),
      message: z.string().openapi({ example: 'Validation failed.' }),
      fields: z.record(z.string(), z.string()).optional().openapi({ example: { email: 'Enter a valid email address.' } }),
    }),
  })
  .openapi('Error');

export const OkSchema = z.object({ ok: z.literal(true) }).openapi('Ok');

// ---- Auth ----
export const UserSchema = z
  .object({
    id: z.string().openapi({ example: 'usr_001' }),
    name: z.string(),
    email: z.string(),
    role: z.enum(ROLES),
    locked: z.boolean(),
  })
  .openapi('User');
export const WorkspaceSchema = z
  .object({ id: z.string().openapi({ example: 'ws_demo' }), name: z.string() })
  .openapi('Workspace');
export const MeSchema = z.object({ user: UserSchema, workspace: WorkspaceSchema }).openapi('Me');
export const AuthResultSchema = z
  .object({ user: UserSchema, workspace: WorkspaceSchema, token: z.string() })
  .openapi('AuthResult');

const email = (label: string) =>
  text(label, 200)
    .min(1, `${label} is required.`)
    .toLowerCase()
    .pipe(z.email('Enter a valid email address.'));

export const LoginSchema = z
  .object({
    email: text('Email', 200).min(1, 'Email is required.').toLowerCase().openapi({ example: 'admin@orderly.test' }),
    password: z
      .string({ error: 'Password is required.' })
      .min(1, 'Password is required.')
      .max(200, 'Password must be at most 200 characters.')
      .openapi({ example: 'orderly123' }),
  })
  .openapi('Login');

export const SecondFactorSchema = z
  .object({
    secondFactor: z.literal('totp'),
    challenge: z.string().openapi({ description: 'Send it back with the code to POST /api/auth/login/totp. Valid for 5 minutes.' }),
  })
  .openapi('SecondFactorRequired');
export const TotpLoginSchema = z
  .object({
    challenge: z.string({ error: 'Challenge is required.' }).min(1, 'Challenge is required.').max(200),
    code: z
      .string({ error: 'Code is required.' })
      .trim()
      .regex(/^\d{6}$/, 'Enter the 6-digit code.')
      .openapi({ example: '123456' }),
  })
  .openapi('TotpLogin');

export const SignupSchema = z
  .object({
    name: requiredText('Name', 100),
    email: email('Email'),
    password: z
      .string({ error: 'Password is required.' })
      .min(8, 'Password must be at least 8 characters.')
      .max(200, 'Password must be at most 200 characters.'),
    workspaceName: requiredText('Workspace name', 100),
  })
  .openapi('Signup');

// ---- Customers ----
export const CustomerSchema = z
  .object({
    id: z.string().openapi({ example: 'cus_001' }),
    name: z.string(),
    email: z.string(),
    phone: z.string(),
    company: z.string(),
    country: z.string().openapi({ example: 'US', description: 'ISO 3166-1 alpha-2 code' }),
    status: z.enum(CUSTOMER_STATUSES),
    tier: z.enum(TIERS),
    notes: z.string(),
    newsletter: z.boolean(),
    createdAt: z.string().openapi({ format: 'date-time' }),
    updatedAt: z.string().openapi({ format: 'date-time' }),
    version: z.number().int(),
  })
  .openapi('Customer');
export type Customer = z.infer<typeof CustomerSchema>;

const customerFields = {
  name: requiredText('Name', 100),
  email: email('Email'),
  phone: text('Phone', 40),
  company: text('Company', 100),
  country: z
    .string({ error: 'Country must be a two-letter code.' })
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{2}$/, 'Country must be a two-letter code.'),
  status: z.enum(CUSTOMER_STATUSES, { error: 'Status must be active, inactive or lead.' }),
  tier: z.enum(TIERS, { error: 'Tier must be standard, gold or platinum.' }),
  notes: text('Notes', 500),
  newsletter: z.boolean({ error: 'Newsletter must be true or false.' }),
};
export const CustomerCreateSchema = z
  .object({
    name: customerFields.name,
    email: customerFields.email,
    phone: customerFields.phone.optional(),
    company: customerFields.company.optional(),
    country: customerFields.country.optional(),
    status: customerFields.status.optional(),
    tier: customerFields.tier.optional(),
    notes: customerFields.notes.optional(),
    newsletter: customerFields.newsletter.optional(),
  })
  .openapi('CustomerCreate');
export const CustomerUpdateSchema = z.object(customerFields).partial().openapi('CustomerUpdate');

export const CustomerQuerySchema = z.object({
  page: z
    .string()
    .regex(/^[1-9]\d{0,6}$/, 'Page must be a whole number from 1.')
    .optional()
    .openapi({ example: '1' }),
  pageSize: z.enum(['10', '25', '50'], { error: 'Page size must be 10, 25 or 50.' }).optional(),
  sort: z.enum(['name', 'company', 'createdAt', 'status'], { error: 'Sort must be name, company, createdAt or status.' }).optional(),
  order: z.enum(['asc', 'desc'], { error: 'Order must be asc or desc.' }).optional(),
  q: z.string().max(100, 'Search must be at most 100 characters.').optional(),
  status: filter(CUSTOMER_STATUSES),
  tier: filter(TIERS),
  country: z.string().max(2).optional(),
});
export type CustomerQuery = z.infer<typeof CustomerQuerySchema>;

export const CustomerListSchema = z
  .object({ items: z.array(CustomerSchema), page: z.number().int(), pageSize: z.number().int(), total: z.number().int() })
  .openapi('CustomerList');

export const BulkSchema = z
  .object({
    ids: z
      .array(z.string(), { error: 'Ids must be a list.' })
      .min(1, 'Choose at least one customer.')
      .max(200, 'Choose at most 200 customers.'),
    action: z.enum(['activate', 'deactivate', 'delete'], { error: 'Action must be activate, deactivate or delete.' }),
  })
  .openapi('CustomerBulk');
export const BulkResultSchema = z
  .object({
    action: z.enum(['activate', 'deactivate', 'delete']),
    affected: z.array(z.string()),
    skipped: z.array(z.object({ id: z.string(), reason: z.enum(['not_found', 'has_open_orders']) })),
  })
  .openapi('CustomerBulkResult');

export const AttachmentSchema = z
  .object({
    id: z.string().openapi({ example: 'att_001' }),
    customerId: z.string(),
    fileName: z.string(),
    size: z.number().int(),
    mimeType: z.string(),
    uploadedAt: z.string().openapi({ format: 'date-time' }),
  })
  .openapi('Attachment');
export type Attachment = z.infer<typeof AttachmentSchema>;
export const AttachmentListSchema = z
  .object({ items: z.array(AttachmentSchema), total: z.number().int() })
  .openapi('AttachmentList');

// ---- Products ----
export const ProductSchema = z
  .object({
    id: z.string().openapi({ example: 'prd_001' }),
    sku: z.string(),
    name: z.string(),
    category: z.string(),
    price: z.number().int().openapi({ description: 'Integer cents' }),
    stock: z.number().int(),
    active: z.boolean(),
  })
  .openapi('Product');
export type Product = z.infer<typeof ProductSchema>;
export const ProductListSchema = z.object({ items: z.array(ProductSchema), total: z.number().int() }).openapi('ProductList');
export const ProductQuerySchema = z.object({
  q: z.string().max(100).optional(),
  category: z.string().max(100).optional(),
  active: filter(['true', 'false']),
});

// ---- Orders ----
export const OrderLineSchema = z
  .object({
    productId: z.string(),
    productName: z.string(),
    sku: z.string(),
    quantity: z.number().int(),
    unitPrice: z.number().int().openapi({ description: 'Integer cents, copied from the product' }),
    lineTotal: z.number().int(),
  })
  .openapi('OrderLine');
export type OrderLine = z.infer<typeof OrderLineSchema>;
export const OrderSchema = z
  .object({
    id: z.string().openapi({ example: 'ord_001' }),
    number: z.string().openapi({ example: 'ORD-1001' }),
    customerId: z.string(),
    customerName: z.string(),
    status: z.enum(ORDER_STATUSES),
    lines: z.array(OrderLineSchema),
    subtotal: z.number().int(),
    discountPercent: z.number().int(),
    total: z.number().int().openapi({ description: 'Integer cents, computed by the server' }),
    dueDate: z.string().nullable().openapi({ format: 'date' }),
    shipAfter: z.string().nullable().openapi({ format: 'date' }),
    priority: z.enum(PRIORITIES),
    giftWrap: z.boolean(),
    note: z.string(),
    cancelReason: z.string().nullable(),
    createdAt: z.string().openapi({ format: 'date-time' }),
    updatedAt: z.string().openapi({ format: 'date-time' }),
    version: z.number().int(),
  })
  .openapi('Order');
export type Order = z.infer<typeof OrderSchema>;
export const OrderListSchema = z.object({ items: z.array(OrderSchema), total: z.number().int() }).openapi('OrderList');

const orderFields = {
  customerId: requiredText('Customer', 50),
  lines: z
    .array(
      z.object({
        productId: requiredText('Product', 50),
        quantity: z
          .number({ error: 'Quantity must be a number.' })
          .int('Quantity must be a whole number.')
          .min(1, 'Quantity must be at least 1.')
          .max(999, 'Quantity must be at most 999.'),
        unitPrice: z.number().optional().openapi({ description: 'Ignored: the server uses the product price' }),
      }),
      { error: 'Add at least one line.' },
    )
    .min(1, 'Add at least one line.')
    .max(50, 'An order can have at most 50 lines.'),
  dueDate: dateOnly('Due date').nullable(),
  shipAfter: dateOnly('Ship after').nullable(),
  priority: z.enum(PRIORITIES, { error: 'Priority must be low, normal or high.' }),
  giftWrap: z.boolean({ error: 'Gift wrap must be true or false.' }),
  discountPercent: z
    .number({ error: 'Discount must be a number.' })
    .int('Discount must be a whole number.')
    .min(0, 'Discount must be between 0 and 20.')
    .max(20, 'Discount must be between 0 and 20.'),
  note: text('Note', 500),
};
export const OrderCreateSchema = z
  .object({
    customerId: orderFields.customerId,
    lines: orderFields.lines,
    dueDate: orderFields.dueDate.optional(),
    shipAfter: orderFields.shipAfter.optional(),
    priority: orderFields.priority.optional(),
    giftWrap: orderFields.giftWrap.optional(),
    discountPercent: orderFields.discountPercent.optional(),
    note: orderFields.note.optional(),
    status: z.enum(['draft', 'placed'], { error: 'A new order is a draft or placed.' }).optional(),
  })
  .openapi('OrderCreate');
export const OrderUpdateSchema = z.object(orderFields).partial().openapi('OrderUpdate');
export const OrderStatusSchema = z
  .object({
    status: z.enum(ORDER_STATUSES, { error: 'Status must be draft, placed, paid, shipped or cancelled.' }),
    reason: text('Reason', 200).optional(),
  })
  .openapi('OrderStatusChange');
export const OrderQuerySchema = z.object({
  status: filter(ORDER_STATUSES),
  priority: filter(PRIORITIES),
  customerId: z.string().max(50).optional(),
  q: z.string().max(100).optional(),
  limit: z.string().regex(/^[1-9]\d{0,2}$/, 'Limit must be a whole number from 1 to 999.').optional(),
});

// ---- Tasks ----
export const TaskSchema = z
  .object({
    id: z.string().openapi({ example: 'tsk_001' }),
    title: z.string(),
    column: z.enum(TASK_COLUMNS),
    position: z.number().int().openapi({ description: 'Zero-based index inside the column' }),
    assigneeId: z.string().nullable(),
    dueDate: z.string().nullable().openapi({ format: 'date' }),
  })
  .openapi('Task');
export type Task = z.infer<typeof TaskSchema>;
export const TaskListSchema = z.object({ items: z.array(TaskSchema), total: z.number().int() }).openapi('TaskList');
const taskColumn = z.enum(TASK_COLUMNS, { error: 'Column must be todo, doing or done.' });
export const TaskCreateSchema = z
  .object({
    title: requiredText('Title', 200),
    column: taskColumn.optional(),
    assigneeId: z.string().max(50).nullable().optional(),
    dueDate: dateOnly('Due date').nullable().optional(),
  })
  .openapi('TaskCreate');
export const TaskUpdateSchema = z
  .object({
    title: requiredText('Title', 200).optional(),
    assigneeId: z.string().max(50).nullable().optional(),
    dueDate: dateOnly('Due date').nullable().optional(),
  })
  .openapi('TaskUpdate');
export const TaskReorderSchema = z
  .object({
    id: requiredText('Task', 50),
    column: taskColumn,
    position: z
      .number({ error: 'Position must be a number.' })
      .int('Position must be a whole number.')
      .min(0, 'Position must be 0 or more.'),
  })
  .openapi('TaskReorder');

// ---- Reports, widgets, users, audit ----
export const SalesReportSchema = z
  .object({
    generatedAt: z.string().openapi({ format: 'date-time' }),
    rows: z.array(z.object({ category: z.string(), orders: z.number().int(), units: z.number().int(), revenue: z.number().int() })),
    totals: z.object({ orders: z.number().int(), units: z.number().int(), revenue: z.number().int() }),
  })
  .openapi('SalesReport');
export const ReportStatusSchema = z
  .object({
    status: z.enum(['running', 'ready']),
    startedAt: z.string().openapi({ format: 'date-time' }),
    readyAt: z.string().openapi({ format: 'date-time' }),
  })
  .openapi('ReportStatus');
export const RatesSchema = z
  .object({ base: z.string(), asOf: z.string(), rates: z.record(z.string(), z.number()) })
  .openapi('Rates');
export const WeatherSchema = z
  .object({ city: z.string(), temperatureC: z.number(), condition: z.string(), updatedAt: z.string() })
  .openapi('Weather');
export const UserListSchema = z.object({ items: z.array(UserSchema), total: z.number().int() }).openapi('UserList');
export const AuditEntrySchema = z
  .object({
    id: z.number().int(),
    at: z.string().openapi({ format: 'date-time' }),
    userId: z.string().nullable(),
    method: z.string(),
    path: z.string(),
    status: z.number().int(),
  })
  .openapi('AuditEntry');
export const AuditListSchema = z.object({ items: z.array(AuditEntrySchema), total: z.number().int() }).openapi('AuditList');

export const HealthSchema = z.object({ status: z.literal('ok'), version: z.string() }).openapi('Health');
export const VersionSchema = z
  .object({
    version: z.string(),
    features: z.object({ testApi: z.boolean(), delaySwitch: z.boolean(), failSwitch: z.boolean() }),
  })
  .openapi('Version');

// ---- Test support ----
const TestUserSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  password: z.string(),
  role: z.enum(ROLES),
  token: z.string(),
});
export const TestWorkspaceSchema = z
  .object({
    workspace: WorkspaceSchema,
    users: z.object({ admin: TestUserSchema, manager: TestUserSchema, viewer: TestUserSchema }),
  })
  .openapi('TestWorkspace');
export const TestWorkspaceCreateSchema = z
  .object({ name: text('Name', 100).optional() })
  .openapi('TestWorkspaceCreate');
export const ResetResultSchema = z.object({ ok: z.literal(true), workspace: WorkspaceSchema }).openapi('ResetResult');

export const IdParam = z.object({ id: z.string().max(50).openapi({ param: { name: 'id', in: 'path' }, example: 'cus_001' }) });
export const AttachmentParams = z.object({
  id: z.string().max(50).openapi({ param: { name: 'id', in: 'path' }, example: 'cus_001' }),
  attachmentId: z.string().max(50).openapi({ param: { name: 'attachmentId', in: 'path' }, example: 'att_001' }),
});

// ---- Store (public storefront) ----
export const STORE_SORTS = ['featured', 'price-asc', 'price-desc', 'rating', 'name'] as const;
export const StoreProductSchema = z
  .object({
    id: z.string().openapi({ example: 'prd_008' }),
    sku: z.string().openapi({ example: 'FUR-002' }),
    name: z.string().openapi({ example: 'Task chair' }),
    category: z.string().openapi({ example: 'Furniture' }),
    categorySlug: z.string().openapi({ example: 'furniture' }),
    price: z.number().int().openapi({ description: 'Integer cents' }),
    stock: z.number().int(),
    inStock: z.boolean(),
    description: z.string(),
    rating: z.number().openapi({ description: 'One decimal, 3.6 to 4.9', example: 4.6 }),
    reviewCount: z.number().int(),
    image: z.string().openapi({ example: '/products/fur-002.webp' }),
  })
  .openapi('StoreProduct');
export type StoreProduct = z.infer<typeof StoreProductSchema>;
export const StoreProductListSchema = z
  .object({
    items: z.array(StoreProductSchema),
    page: z.number().int(),
    pageSize: z.number().int(),
    total: z.number().int(),
  })
  .openapi('StoreProductList');
export const StoreProductQuerySchema = z.object({
  q: z.string().max(100).optional(),
  category: z.string().max(100).optional().openapi({ description: 'Category slug (`furniture`) or name (`Furniture`)' }),
  sort: filter(STORE_SORTS),
  page: z.string().regex(/^[1-9]\d{0,5}$/, 'page must be a whole number from 1.').optional(),
  pageSize: z.string().regex(/^([1-9]|[1-3]\d|4[0-8])$/, 'pageSize must be 1 to 48.').optional(),
});
export const SkuParam = z.object({
  sku: z.string().max(50).openapi({ param: { name: 'sku', in: 'path' }, example: 'FUR-002' }),
});
export const StoreCategorySchema = z
  .object({
    name: z.string().openapi({ example: 'Furniture' }),
    slug: z.string().openapi({ example: 'furniture' }),
    description: z.string(),
    image: z.string().openapi({ example: '/products/cat-furniture.webp' }),
    productCount: z.number().int(),
  })
  .openapi('StoreCategory');
export const StoreCategoryListSchema = z
  .object({ items: z.array(StoreCategorySchema), total: z.number().int() })
  .openapi('StoreCategoryList');

const digitsOnly = (value: string) => value.replace(/[\s-]/g, '');
export const CheckoutSchema = z
  .object({
    items: z
      .array(
        z.object({
          sku: z.string().trim().max(50).optional(),
          productId: z.string().trim().max(50).optional(),
          quantity: z
            .number({ error: 'Quantity must be a number.' })
            .int('Quantity must be a whole number.')
            .min(1, 'Quantity must be at least 1.')
            .max(99, 'Quantity must be at most 99.'),
        }),
        { error: 'Items are required.' },
      )
      .min(1, 'The cart is empty.')
      .max(50, 'At most 50 items.'),
    contact: z.object(
      {
        name: requiredText('Name', 100),
        email: email('Email'),
      },
      { error: 'Contact is required.' },
    ),
    shipping: z.object(
      {
        line1: requiredText('Address', 200),
        city: requiredText('City', 100),
        postcode: requiredText('Postcode', 20),
        country: z
          .string({ error: 'Country is required.' })
          .trim()
          .regex(/^[A-Za-z]{2}$/, 'Country must be a two-letter code.')
          .toUpperCase(),
      },
      { error: 'Shipping is required.' },
    ),
    payment: z.object(
      {
        cardNumber: z
          .string({ error: 'Card number is required.' })
          .transform(digitsOnly)
          .pipe(z.string().regex(/^\d{12,19}$/, 'Enter the card number.')),
        expiry: z
          .string({ error: 'Expiry is required.' })
          .trim()
          .regex(/^(0[1-9]|1[0-2])\s?\/\s?\d{2}$/, 'Expiry must look like MM/YY.'),
        cvc: z
          .string({ error: 'CVC is required.' })
          .trim()
          .regex(/^\d{3,4}$/, 'CVC must be 3 or 4 digits.'),
      },
      { error: 'Payment is required.' },
    ),
  })
  .openapi('CheckoutRequest', {
    example: {
      items: [{ sku: 'FUR-002', quantity: 1 }],
      contact: { name: 'Robin Vale', email: 'robin.vale@example.test' },
      shipping: { line1: '12 Harbour Road', city: 'Portsmouth', postcode: 'PO1 2AB', country: 'GB' },
      payment: { cardNumber: '4242 4242 4242 4242', expiry: '12/30', cvc: '123' },
    },
  });
export const CheckoutResultSchema = z
  .object({
    orderNumber: z.string().openapi({ example: 'ORD-1041' }),
    orderId: z.string().openapi({ example: 'ord_041' }),
    total: z.number().int().openapi({ description: 'Integer cents' }),
    status: z.literal('paid'),
    cardLast4: z.string().openapi({ example: '4242' }),
    customerId: z.string().openapi({ example: 'cus_061' }),
  })
  .openapi('CheckoutResult');
