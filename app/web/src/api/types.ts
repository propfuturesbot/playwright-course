// Shapes of the Orderly API as the web app uses them.
// The server's CONTRACT-NOTES.md is the source of truth; adjust here only.

export type Role = 'admin' | 'manager' | 'viewer';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  locked?: boolean;
}

export interface Workspace {
  id: string;
  name: string;
}

export interface Session {
  user: User;
  workspace: Workspace;
}

/** Answer of POST /api/auth/login for a user with a TOTP second factor. */
export interface SecondFactor {
  secondFactor: 'totp';
  challenge: string;
}

export interface Passkey {
  id: string;
  name: string;
  createdAt: string;
  lastUsedAt: string | null;
}

/** WebAuthn options in their JSON form, plus the id of the server-side challenge. */
export interface PasskeyOptions {
  challengeId: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  options: any;
}

export interface GraphqlResult<T> {
  data?: T | null;
  errors?: { message: string; extensions?: { code?: string } }[];
}

export type CustomerStatus = 'active' | 'inactive' | 'lead';
export type CustomerTier = 'standard' | 'gold' | 'platinum';

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  country: string;
  status: CustomerStatus;
  tier: CustomerTier;
  notes: string;
  newsletter: boolean;
  createdAt: string;
  updatedAt: string;
  version: number;
}

export interface CustomerInput {
  name: string;
  email: string;
  phone: string;
  company: string;
  country: string;
  status: CustomerStatus;
  tier: CustomerTier;
  notes: string;
  newsletter: boolean;
}

export type CustomerSort = 'name' | 'company' | 'createdAt' | 'status';
export type SortOrder = 'asc' | 'desc';

export interface CustomerQuery {
  page?: number;
  pageSize?: number;
  sort?: CustomerSort;
  order?: SortOrder;
  q?: string;
  status?: string;
  tier?: string;
  country?: string;
}

export interface Paged<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  active: boolean;
}

export type OrderStatus = 'draft' | 'placed' | 'paid' | 'shipped' | 'cancelled';
export type Priority = 'low' | 'normal' | 'high';

export interface OrderLine {
  productId: string;
  productName: string;
  sku: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface Order {
  id: string;
  number: string;
  customerId: string;
  customerName: string;
  status: OrderStatus;
  lines: OrderLine[];
  subtotal: number;
  discountPercent: number;
  total: number;
  dueDate: string | null;
  shipAfter: string | null;
  priority: Priority;
  giftWrap: boolean;
  note: string;
  cancelReason: string | null;
  createdAt: string;
  updatedAt: string;
  version: number;
}

export interface OrderInput {
  customerId: string;
  lines: Array<{ productId: string; quantity: number }>;
  dueDate: string | null;
  shipAfter: string | null;
  priority: Priority;
  giftWrap: boolean;
  discountPercent: number;
  note: string;
  status?: 'draft' | 'placed';
}

export type TaskColumn = 'todo' | 'doing' | 'done';

export interface Task {
  id: string;
  title: string;
  column: TaskColumn;
  position: number;
  assigneeId: string | null;
  dueDate: string | null;
}

export interface Attachment {
  id: string;
  customerId: string;
  fileName: string;
  size: number;
  mimeType: string;
  uploadedAt: string;
}

export interface SalesRow {
  category: string;
  orders: number;
  units: number;
  revenue: number;
}

export interface SalesReport {
  generatedAt: string;
  rows: SalesRow[];
  totals: { orders: number; units: number; revenue: number };
}

export interface ReportStatus {
  status: 'running' | 'ready';
}

export interface RatesWidget {
  base: string;
  asOf: string;
  rates: Record<string, number>;
}

export interface WeatherWidget {
  city: string;
  temperatureC: number;
  condition: string;
  updatedAt: string;
}

export interface BulkResult {
  action: 'activate' | 'deactivate' | 'delete';
  affected: string[];
  skipped: Array<{ id: string; reason: 'not_found' | 'has_open_orders' }>;
}

// ---- Store (public storefront) ----

export type StoreSort = 'featured' | 'price-asc' | 'price-desc' | 'rating' | 'name';

export interface StoreProduct {
  id: string;
  sku: string;
  name: string;
  category: string;
  categorySlug: string;
  /** Integer cents. */
  price: number;
  stock: number;
  inStock: boolean;
  description: string;
  rating: number;
  reviewCount: number;
  image: string;
}

export interface StoreProductQuery {
  q?: string;
  category?: string;
  sort?: StoreSort;
  page?: number;
  pageSize?: number;
}

export interface StoreCategory {
  name: string;
  slug: string;
  description: string;
  image: string;
  productCount: number;
}

export interface CheckoutInput {
  items: Array<{ sku: string; quantity: number }>;
  contact: { name: string; email: string };
  shipping: { line1: string; city: string; postcode: string; country: string };
  payment: { cardNumber: string; expiry: string; cvc: string };
}

export interface CheckoutResult {
  orderNumber: string;
  orderId: string;
  total: number;
  status: 'paid';
  cardLast4: string;
  customerId: string;
}
