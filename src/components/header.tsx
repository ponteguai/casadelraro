'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Search, ShoppingBag } from 'lucide-react';
import { useCart } from '@/lib/cart-store';
import { BRAND } from '@/lib/brand';

export function Header() {
  const { count } = useCart();

  return (
    <header className="sticky top-0 z-40 border-b border-sand/70 bg-ivory/90 backdrop-blur supports-[backdrop-filter]:bg-ivory/75">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:h-20 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-3" aria-label={BRAND.name + ': página inicial'}>
          <Image
            src="/brand/logo-instagram.jpg"
            alt=""
            width={48}
            height={48}
            priority
            className="h-10 w-10 rounded-full ring-1 ring-gold/40 sm:h-12 sm:w-12"
          />
          <span className="flex flex-col leading-none">
            <span className="whitespace-nowrap font-display text-base font-semibold uppercase tracking-[0.14em] text-gold-gradient sm:text-xl sm:tracking-[0.18em] xl:text-2xl">
              {BRAND.name}
            </span>
            <span className="mt-1 hidden whitespace-nowrap text-[10px] uppercase tracking-[0.35em] text-ink-soft xl:block">{BRAND.tagline}</span>
          </span>
        </Link>

        <nav aria-label="Principal" className="flex items-center gap-1 whitespace-nowrap text-xs font-medium uppercase tracking-[0.18em] lg:gap-3 xl:gap-4">
          <Link href="/marcas" className="hidden px-2 py-2 hover:text-gold md:inline">
            Marcas
          </Link>
          <Link href="/perfumes" className="hidden px-2 py-2 hover:text-gold md:inline">
            Perfumes
          </Link>
          <Link href="/#sobre" className="hidden px-2 py-2 hover:text-gold 2xl:inline">
            A Casa
          </Link>
          <Link href="/#contato" className="hidden px-2 py-2 hover:text-gold xl:inline">
            Contato
          </Link>
          <Link href="/pedido" className="hidden px-2 py-2 hover:text-gold md:inline">
            Meu pedido
          </Link>
          <form action="/perfumes" method="get" role="search" className="relative hidden 2xl:block">
            <label htmlFor="busca-header" className="sr-only">
              Buscar perfume
            </label>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gold" aria-hidden="true" />
            <input
              id="busca-header"
              name="q"
              type="search"
              maxLength={100}
              autoComplete="off"
              placeholder="Buscar perfume ou marca"
              className="h-10 w-56 rounded-full border border-sand bg-white/70 pl-10 pr-4 text-xs tracking-wide text-ink outline-none transition placeholder:text-ink-soft/60 focus:w-72 focus:border-gold"
            />
          </form>
          <Link
            href="/perfumes"
            aria-label="Buscar perfumes"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink transition hover:text-gold max-[359px]:hidden sm:h-11 sm:w-11 2xl:hidden"
          >
            <Search className="h-5 w-5" aria-hidden="true" />
          </Link>
          <Link
            href="/carrinho"
            className="relative inline-flex h-11 w-11 items-center justify-center rounded-full border border-gold/40 text-ink transition hover:border-gold hover:text-gold"
            aria-label={count > 0 ? `Carrinho com ${count} ${count === 1 ? 'item' : 'itens'}` : 'Carrinho vazio'}
          >
            <ShoppingBag className="h-5 w-5" aria-hidden="true" />
            {count > 0 && (
              <span className="bg-gold-gradient absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[10px] font-semibold text-white">
                {count > 99 ? '99+' : count}
              </span>
            )}
          </Link>
        </nav>
      </div>
      <nav aria-label="Seções" className="border-t border-sand/70 md:hidden">
        <ul className="flex h-11 items-center justify-center gap-8 text-[11px] font-semibold uppercase tracking-[0.25em]">
          <li>
            <Link href="/marcas" className="py-3 hover:text-gold">
              Marcas
            </Link>
          </li>
          <li>
            <Link href="/perfumes" className="py-3 hover:text-gold">
              Perfumes
            </Link>
          </li>
          <li>
            <Link href="/pedido" className="py-3 hover:text-gold">
              Pedido
            </Link>
          </li>
        </ul>
      </nav>
    </header>
  );
}
