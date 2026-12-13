// The only module that talks to the server. Everything goes through `request`,
// which adds the delay/fault switch headers and turns error responses into ApiError.

import type {
  Attachment,
  GraphqlResult,
  Passkey,
  PasskeyOptions,
  SecondFactor,
  BulkResult,
  Customer,
  CustomerInput,
  CustomerQuery,
  Order,
  OrderInput,
  OrderStatus,
  Paged,
  Product,
  RatesWidget,
  ReportStatus,
  SalesReport,
  Session,
  CheckoutInput,
  CheckoutResult,
  StoreCategory,
  StoreProduct,
  StoreProductQuery,
  Task,
  TaskColumn,
  User,
  WeatherWidget,
} from './types';

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fields: Record<string, string>;

  constructor(status: number, code: string, message: string, fields: Record<string, string> = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

/** Text to show a user for any thrown value. */
export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 403) return 'You do not have permission to do that.';
    return error.message;
  }
  if (error instanceof Error) return error.message;
  return 'Something went wrong.';
}

let onUnauthorized: (() => void) | null = null;

/** Called when any request (except the auth calls) answers 401. */
export function setUnauthorizedHandler(handler: (() => void) | null): void {
  onUnauthorized = handler;
}

/**
 * Delay and fault switches. A test or a student sets these in localStorage
 * and every API call of the web app carries them to the server:
 *   localStorage.setItem('orderly.delay', '2000')  ->  x-orderly-delay: 2000
 *   localStorage.setItem('orderly.fail', '500')    ->  x-orderly-fail: 500
 * One exception: the session check (GET /api/me) never carries the fail
 * switch, otherwise a forced failure would look like being signed out and
 * every page would redirect to the sign-in page.
 */
function switchHeaders(withFail: boolean): Record<string, string> {
  const headers: Record<string, string> = {};
  try {
    const delay = window.localStorage.getItem('orderly.delay');
    const fail = window.localStorage.getItem('orderly.fail');
    if (delay) headers['x-orderly-delay'] = delay;
    if (fail && withFail) headers['x-orderly-fail'] = fail;
  } catch {
    // Storage can be blocked; the switches are optional.
  }
  return headers;
}

type QueryValue = string | number | boolean | null | undefined;

function withQuery(path: string, query?: object): string {
  if (!query) return path;
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query) as Array<[string, QueryValue]>) {
    if (value !== undefined && value !== null && value !== '') params.set(key, String(value));
  }
  const text = params.toString();
  return text ? `${path}?${text}` : path;
}

interface RequestOptions {
  query?: object;
  /** Sent as JSON, or as multipart when it is a FormData. */
  body?: unknown;
  headers?: Record<string, string>;
  /** Do not call the unauthorized handler on 401 (login, me). */
  quiet401?: boolean;
  /** Do not forward the `orderly.fail` switch (session check only). */
  noFailSwitch?: boolean;
}

async function toApiError(response: Response): Promise<ApiError> {
  let code = `http_${response.status}`;
  let message = `Request failed with status ${response.status}.`;
  let fields: Record<string, string> = {};
  try {
    const body = (await response.json()) as {
      error?: { code?: string; message?: string; fields?: Record<string, string> };
    };
    if (body.error) {
      code = body.error.code ?? code;
      message = body.error.message ?? message;
      fields = body.error.fields ?? {};
    }
  } catch {
    // Not JSON: keep the generic message.
  }
  return new ApiError(response.status, code, message, fields);
}

async function send(method: string, path: string, options: RequestOptions = {}): Promise<Response> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...switchHeaders(!options.noFailSwitch),
    ...options.headers,
  };
  let body: BodyInit | undefined;
  if (options.body instanceof FormData) {
    body = options.body;
  } else if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(options.body);
  }
  const response = await fetch(withQuery(path, options.query), {
    method,
    headers,
    body,
    credentials: 'same-origin',
  });
  if (!response.ok) {
    if (response.status === 401 && !options.quiet401) onUnauthorized?.();
    throw await toApiError(response);
  }
  return response;
}

async function request<T>(method: string, path: string, options?: RequestOptions): Promise<T> {
  const response = await send(method, path, options);
  if (response.status === 204) return undefined as T;
  const text = await response.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

/** Accepts both a bare array and `{ items: [...] }`. */
function asList<T>(value: T[] | { items: T[] }): T[] {
  return Array.isArray(value) ? value : value.items;
}

export interface WithEtag<T> {
  data: T;
  etag: string | null;
}

export const api = {
  // Auth
  me: () => request<Session>('GET', '/api/me', { quiet401: true, noFailSwitch: true }),
  /** A user with a second factor gets `{ secondFactor, challenge }` instead of a session (status 202). */
  login: (email: string, password: string) =>
    request<Session | SecondFactor>('POST', '/api/auth/login', { body: { email, password }, quiet401: true }),
  loginTotp: (challenge: string, code: string) =>
    request<Session>('POST', '/api/auth/login/totp', { body: { challenge, code }, quiet401: true }),

  // Passkeys (WebAuthn)
  passkeys: () => request<{ items: Passkey[]; total: number }>('GET', '/api/passkeys'),
  passkeyRegisterOptions: () => request<PasskeyOptions>('POST', '/api/passkeys/register/options'),
  passkeyRegister: (challengeId: string, response: unknown, name?: string) =>
    request<Passkey>('POST', '/api/passkeys/register', { body: { challengeId, response, name } }),
  passkeyRemove: (id: string) => request<void>('DELETE', `/api/passkeys/${encodeURIComponent(id)}`),
  passkeyLoginOptions: () => request<PasskeyOptions>('POST', '/api/auth/passkey/options', { quiet401: true }),
  passkeyLogin: (challengeId: string, response: unknown) =>
    request<Session>('POST', '/api/auth/passkey', { body: { challengeId, response }, quiet401: true }),

  /** One GraphQL operation. Resolves with `data` and `errors` as the server sent them (status 200). */
  graphql: <T>(operationName: string, query: string, variables?: Record<string, unknown>) =>
    request<GraphqlResult<T>>('POST', '/api/graphql', { body: { operationName, query, variables } }),
  signup: (input: { name: string; email: string; password: string; workspaceName: string }) =>
    request<Session>('POST', '/api/auth/signup', { body: input, quiet401: true }),
  logout: () => request<void>('POST', '/api/auth/logout', { quiet401: true }),

  // Customers
  customers: (query: CustomerQuery) => request<Paged<Customer>>('GET', '/api/customers', { query }),
  async customer(id: string): Promise<WithEtag<Customer>> {
    const response = await send('GET', `/api/customers/${encodeURIComponent(id)}`);
    return { data: (await response.json()) as Customer, etag: response.headers.get('ETag') };
  },
  createCustomer: (input: CustomerInput) => request<Customer>('POST', '/api/customers', { body: input }),
  updateCustomer: (id: string, input: CustomerInput, etag: string | null) =>
    request<Customer>('PUT', `/api/customers/${encodeURIComponent(id)}`, {
      body: input,
      headers: etag ? { 'If-Match': etag } : undefined,
    }),
  /** Changes only the fields given (the server keeps the others). */
  patchCustomer: (id: string, changes: Partial<CustomerInput>, etag: string | null = null) =>
    request<Customer>('PUT', `/api/customers/${encodeURIComponent(id)}`, {
      body: changes,
      headers: etag ? { 'If-Match': etag } : undefined,
    }),
  deleteCustomer: (id: string) => request<void>('DELETE', `/api/customers/${encodeURIComponent(id)}`),
  bulkCustomers: (ids: string[], action: 'activate' | 'deactivate' | 'delete') =>
    request<BulkResult>('POST', '/api/customers/bulk', { body: { ids, action } }),
  async exportCustomersCsv(query: CustomerQuery): Promise<Blob> {
    const response = await send('GET', '/api/customers/export.csv', {
      query,
      headers: { Accept: 'text/csv' },
    });
    return response.blob();
  },

  // Attachments
  attachments: async (customerId: string) =>
    asList(
      await request<Attachment[] | { items: Attachment[] }>(
        'GET',
        `/api/customers/${encodeURIComponent(customerId)}/attachments`,
      ),
    ),
  uploadAttachments(customerId: string, files: File[]) {
    const form = new FormData();
    for (const file of files) form.append('files', file, file.name);
    return request<unknown>('POST', `/api/customers/${encodeURIComponent(customerId)}/attachments`, { body: form });
  },
  attachmentDownloadUrl: (customerId: string, attachmentId: string) =>
    `/api/customers/${encodeURIComponent(customerId)}/attachments/${encodeURIComponent(attachmentId)}/download`,
  deleteAttachment: (customerId: string, attachmentId: string) =>
    request<void>(
      'DELETE',
      `/api/customers/${encodeURIComponent(customerId)}/attachments/${encodeURIComponent(attachmentId)}`,
    ),

  // Products
  products: async (query: { q?: string; category?: string; active?: boolean } = {}) =>
    asList(await request<Product[] | { items: Product[] }>('GET', '/api/products', { query })),

  // Orders
  orders: async (query: { status?: string; customerId?: string; limit?: number } = {}) =>
    asList(await request<Order[] | { items: Order[] }>('GET', '/api/orders', { query })),
  order: (id: string) => request<Order>('GET', `/api/orders/${encodeURIComponent(id)}`),
  createOrder: (input: OrderInput) => request<Order>('POST', '/api/orders', { body: input }),
  updateOrder: (id: string, input: OrderInput) =>
    request<Order>('PUT', `/api/orders/${encodeURIComponent(id)}`, { body: input }),
  setOrderStatus: (id: string, status: OrderStatus, reason?: string) =>
    request<Order>('POST', `/api/orders/${encodeURIComponent(id)}/status`, {
      body: reason === undefined ? { status } : { status, reason },
    }),
  invoiceUrl: (id: string) => `/api/orders/${encodeURIComponent(id)}/invoice`,
  invoicePdfUrl: (id: string) => `/api/orders/${encodeURIComponent(id)}/invoice.pdf`,

  // Tasks
  tasks: async () => asList(await request<Task[] | { items: Task[] }>('GET', '/api/tasks')),
  createTask: (input: { title: string; column: TaskColumn }) => request<Task>('POST', '/api/tasks', { body: input }),
  reorderTask: async (id: string, column: TaskColumn, position: number) =>
    asList(await request<Task[] | { items: Task[] }>('POST', '/api/tasks/reorder', { body: { id, column, position } })),

  // Dashboard
  salesReport: () => request<SalesReport>('GET', '/api/reports/sales'),
  reportStatus: () => request<ReportStatus>('GET', '/api/reports/status'),
  rates: () => request<RatesWidget>('GET', '/api/widgets/rates'),
  weather: () => request<WeatherWidget>('GET', '/api/widgets/weather'),

  // Users
  users: async () => asList(await request<User[] | { items: User[] }>('GET', '/api/users')),

  // Store (public; works with or without a session)
  storeProducts: (query: StoreProductQuery = {}) =>
    request<Paged<StoreProduct>>('GET', '/api/store/products', { query, quiet401: true }),
  storeProduct: (sku: string) =>
    request<StoreProduct>('GET', `/api/store/products/${encodeURIComponent(sku)}`, { quiet401: true }),
  storeCategories: async () =>
    asList(await request<{ items: StoreCategory[] }>('GET', '/api/store/categories', { quiet401: true })),
  checkout: (input: CheckoutInput) =>
    request<CheckoutResult>('POST', '/api/store/checkout', { body: input, quiet401: true }),

  /** Used by the broken page: an API call that the server is told to fail. */
  failingCall: () => send('GET', '/api/health', { headers: { 'x-orderly-fail': '500' }, quiet401: true }),
};
