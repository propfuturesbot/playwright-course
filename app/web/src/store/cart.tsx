import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { StoreProduct } from '../api/types';

/** One cart line. Name, price and image are a snapshot for display; checkout prices come from the server. */
export interface CartLine {
  sku: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
}

export const CART_STORAGE_KEY = 'orderly.cart';
export const MAX_QUANTITY = 99;

interface CartState {
  lines: CartLine[];
  /** Number of items (sum of quantities). */
  count: number;
  subtotal: number;
  add: (product: Pick<StoreProduct, 'sku' | 'name' | 'price' | 'image'>, quantity?: number) => void;
  setQuantity: (sku: string, quantity: number) => void;
  remove: (sku: string) => void;
  clear: () => void;
}

const CartContext = createContext<CartState | null>(null);

function isLine(value: unknown): value is CartLine {
  const line = value as CartLine;
  return (
    typeof line === 'object' && line !== null && typeof line.sku === 'string' && typeof line.name === 'string' &&
    Number.isInteger(line.price) && Number.isInteger(line.quantity) && line.quantity > 0
  );
}

function readCart(): CartLine[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter(isLine) : [];
  } catch {
    return [];
  }
}

/**
 * The shopping cart, kept in localStorage `orderly.cart` as a JSON array of
 * `{ sku, name, price, image, quantity }`. It follows changes made in other tabs.
 */
export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>(readCart);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === CART_STORAGE_KEY || event.key === null) setLines(readCart());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const update = useCallback((change: (previous: CartLine[]) => CartLine[]) => {
    setLines((previous) => {
      const next = change(previous);
      try {
        if (next.length === 0) window.localStorage.removeItem(CART_STORAGE_KEY);
        else window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Storage can be blocked; the cart then lasts for this page only.
      }
      return next;
    });
  }, []);

  const value = useMemo<CartState>(() => {
    const clamp = (n: number) => Math.max(1, Math.min(MAX_QUANTITY, Math.round(n)));
    return {
      lines,
      count: lines.reduce((sum, line) => sum + line.quantity, 0),
      subtotal: lines.reduce((sum, line) => sum + line.quantity * line.price, 0),
      add: (product, quantity = 1) =>
        update((previous) => {
          const found = previous.find((line) => line.sku === product.sku);
          if (found) {
            return previous.map((line) =>
              line.sku === product.sku ? { ...line, quantity: clamp(line.quantity + quantity) } : line,
            );
          }
          const { sku, name, price, image } = product;
          return [...previous, { sku, name, price, image, quantity: clamp(quantity) }];
        }),
      setQuantity: (sku, quantity) =>
        update((previous) => previous.map((line) => (line.sku === sku ? { ...line, quantity: clamp(quantity) } : line))),
      remove: (sku) => update((previous) => previous.filter((line) => line.sku !== sku)),
      clear: () => update(() => []),
    };
  }, [lines, update]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartState {
  const cart = useContext(CartContext);
  if (!cart) throw new Error('useCart must be used inside CartProvider');
  return cart;
}

export const itemsLabel = (count: number) => `${count} ${count === 1 ? 'item' : 'items'}`;
