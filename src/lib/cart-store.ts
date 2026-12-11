'use client';

import { useCallback, useSyncExternalStore } from 'react';
import {
  CART_STORAGE_KEY,
  addToCart,
  loadCart,
  saveCart,
  setQuantity,
  type CartItem,
} from './storefront';

const EMPTY: CartItem[] = [];
const listeners = new Set<() => void>();
let snapshot: CartItem[] | null = null;

function emit(): void {
  for (const listener of listeners) listener();
}

function getSnapshot(): CartItem[] {
  if (snapshot === null) snapshot = loadCart();
  return snapshot;
}

function getServerSnapshot(): CartItem[] {
  return EMPTY;
}

function onStorage(event: StorageEvent): void {
  if (event.key !== null && event.key !== CART_STORAGE_KEY) return;
  snapshot = loadCart();
  emit();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  if (listeners.size === 1) window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener('storage', onStorage);
  };
}

function update(next: (items: CartItem[]) => CartItem[]): void {
  const items = next(getSnapshot());
  if (items === snapshot) return;
  snapshot = items;
  saveCart(items);
  emit();
}

export function useCart() {
  const items = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const count = items.reduce((sum, line) => sum + line.quantity, 0);

  const add = useCallback((productId: string, quantity = 1) => update((current) => addToCart(current, productId, quantity)), []);
  const setQty = useCallback((productId: string, quantity: number) => update((current) => setQuantity(current, productId, quantity)), []);
  const remove = useCallback((productId: string) => update((current) => setQuantity(current, productId, 0)), []);
  const clear = useCallback(() => update(() => EMPTY), []);

  return { items, count, add, setQty, remove, clear };
}
