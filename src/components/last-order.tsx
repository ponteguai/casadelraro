'use client';

import Link from 'next/link';
import { useSyncExternalStore } from 'react';
import { MessageCircle } from 'lucide-react';
import { recallOrderToken } from '@/lib/storefront';
import { whatsappLink } from '@/lib/brand';
import { Ornament } from './ornament';

const noop = () => () => {};

export function LastOrder() {
  // undefined while rendering on the server, then the token saved in this browser (or null).
  const token = useSyncExternalStore<string | null | undefined>(noop, recallOrderToken, () => undefined);

  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-20 text-center">
      <h1 className="font-display text-4xl text-ink sm:text-5xl">Acompanhar pedido</h1>
      <Ornament className="mt-6" />
      {token === undefined ? (
        <div className="skeleton mt-8 h-12 w-64 rounded-full" aria-hidden="true" />
      ) : token ? (
        <>
          <p className="mt-6 text-ink-soft">Encontramos o último pedido feito neste dispositivo.</p>
          <Link
            href={`/pedido/${encodeURIComponent(token)}`}
            className="bg-gold-gradient mt-8 inline-flex h-12 items-center rounded-full px-8 text-xs font-semibold uppercase tracking-[0.25em] text-white"
          >
            Ver meu pedido
          </Link>
        </>
      ) : (
        <p className="mt-6 text-ink-soft">
          Não encontramos pedidos feitos neste dispositivo. Use o link recebido após a compra ou fale com a gente.
        </p>
      )}
      <a
        href={whatsappLink('Olá! Gostaria de saber sobre o meu pedido.')}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-gold-dark underline underline-offset-4"
      >
        <MessageCircle className="h-4 w-4" aria-hidden="true" /> Falar no WhatsApp
      </a>
    </div>
  );
}
