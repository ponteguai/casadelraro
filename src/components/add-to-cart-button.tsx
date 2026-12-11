'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, ShoppingBag } from 'lucide-react';
import { useCart } from '@/lib/cart-store';
import { MAX_CART_LINES } from '@/lib/storefront';

export function AddToCartButton({
  productId,
  productName,
  quantity = 1,
  size = 'md',
}: {
  productId: string;
  productName: string;
  quantity?: number;
  size?: 'sm' | 'md';
}) {
  const { items, add } = useCart();
  const [added, setAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cartFull = items.length >= MAX_CART_LINES && !items.some((line) => line.productId === productId);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const onClick = () => {
    add(productId, quantity);
    setAdded(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setAdded(false), 1800);
  };

  const sizing = size === 'sm' ? 'h-10 px-4 text-[11px]' : 'h-12 px-6 text-xs';

  return (
    <>
      <button
        type="button"
        onClick={onClick}
        disabled={cartFull}
        className={`${sizing} inline-flex w-full items-center justify-center gap-2 rounded-full bg-ink font-semibold uppercase tracking-[0.2em] text-ivory transition hover:bg-gold-dark disabled:cursor-not-allowed disabled:opacity-50`}
      >
        {added ? <Check className="h-4 w-4" aria-hidden="true" /> : <ShoppingBag className="h-4 w-4" aria-hidden="true" />}
        {cartFull ? 'Carrinho cheio' : added ? 'Adicionado' : 'Adicionar'}
      </button>
      <span className="sr-only" aria-live="polite">
        {added ? `${productName} adicionado ao carrinho.` : ''}
      </span>
    </>
  );
}
