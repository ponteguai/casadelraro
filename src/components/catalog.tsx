'use client';

import { useEffect, useRef, useState } from 'react';
import { RefreshCw, Search } from 'lucide-react';
import { errorMessage, isAbortError, listProductsPage, type Product } from '@/lib/storefront';
import { ProductCard, ProductCardSkeleton } from './product-card';

const PAGE_SIZE = 12;

interface Result {
  key: string;
  items: Product[];
  total: number | null;
  /** Fallback when the API does not send X-Total-Count: a full page means there may be more. */
  lastPageFull: boolean;
  error: string | null;
}

export function Catalog({ initialQuery = '' }: { initialQuery?: string }) {
  const [query, setQuery] = useState(initialQuery);
  const [search, setSearch] = useState(initialQuery.trim());
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const [moreError, setMoreError] = useState<string | null>(null);
  const moreController = useRef<AbortController | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setSearch(query.trim()), 350);
    return () => clearTimeout(timer);
  }, [query]);

  const key = `${search}\u0000${attempt}`;
  const loading = result?.key !== key;

  useEffect(() => {
    const controller = new AbortController();
    moreController.current?.abort();
    listProductsPage({ q: search || undefined, limit: PAGE_SIZE, offset: 0 }, { signal: controller.signal })
      .then((page) =>
        setResult({ key, items: page.items, total: page.total, lastPageFull: page.items.length === PAGE_SIZE, error: null }),
      )
      .catch((error: unknown) => {
        if (isAbortError(error)) return;
        setResult({ key, items: [], total: null, lastPageFull: false, error: errorMessage(error) });
      });
    return () => controller.abort();
  }, [key, search]);

  const items = loading ? [] : (result?.items ?? []);
  const total = result?.total ?? null;
  const hasMore = !loading && !result?.error && (total !== null ? items.length < total : (result?.lastPageFull ?? false));

  const loadMore = async () => {
    if (!result || loadingMore) return;
    const controller = new AbortController();
    moreController.current = controller;
    setLoadingMore(true);
    setMoreError(null);
    try {
      const page = await listProductsPage(
        { q: search || undefined, limit: PAGE_SIZE, offset: result.items.length },
        { signal: controller.signal },
      );
      setResult((current) => {
        if (!current || current.key !== result.key) return current;
        const seen = new Set(current.items.map((product) => product.id));
        return {
          ...current,
          items: [...current.items, ...page.items.filter((product) => !seen.has(product.id))],
          total: page.total ?? current.total,
          lastPageFull: page.items.length === PAGE_SIZE,
        };
      });
    } catch (error) {
      if (!isAbortError(error)) setMoreError(errorMessage(error));
    } finally {
      if (moreController.current === controller) setLoadingMore(false);
    }
  };

  return (
    <section id="perfumes" aria-labelledby="perfumes-title" className="mx-auto max-w-6xl scroll-mt-24 px-4 sm:px-6">
      <div className="flex flex-col items-center gap-3 text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.4em] text-gold">Coleção</p>
        <h2 id="perfumes-title" className="font-display text-4xl text-ink sm:text-5xl">
          Nossos perfumes
        </h2>
      </div>

      <div className="mx-auto mt-8 max-w-xl">
        <label htmlFor="busca" className="sr-only">
          Buscar perfume
        </label>
        <div className="relative">
          <Search className="pointer-events-none absolute left-5 top-1/2 h-4 w-4 -translate-y-1/2 text-gold-dark" aria-hidden="true" />
          <input
            id="busca"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar por nome ou marca (ex.: Dior, Creed, Xerjoff)"
            maxLength={100}
            autoComplete="off"
            className="h-13 w-full rounded-full border border-sand bg-white/80 pl-12 pr-5 text-sm shadow-inner outline-none transition placeholder:text-ink-soft/60 focus:border-gold"
          />
        </div>
      </div>

      <p className="mt-6 text-center text-xs uppercase tracking-[0.2em] text-ink-soft" aria-live="polite">
        {!loading && !result?.error && total !== null
          ? `${total} ${total === 1 ? 'perfume' : 'perfumes'}${search ? ` para “${search}”` : ''}`
          : ' '}
      </p>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4" aria-busy={loading}>
        {loading && Array.from({ length: 8 }, (_, index) => <ProductCardSkeleton key={index} />)}
        {items.map((product, index) => (
          <ProductCard key={product.id} product={product} priority={index < 4} />
        ))}
      </div>

      {!loading && result?.error && (
        <div role="alert" className="mx-auto mt-4 flex max-w-md flex-col items-center gap-4 rounded-2xl border border-sand bg-white/70 p-8 text-center">
          <p className="text-sm text-ink-soft">{result.error}</p>
          <button
            type="button"
            onClick={() => setAttempt((value) => value + 1)}
            className="inline-flex h-11 items-center gap-2 rounded-full border border-gold px-6 text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark hover:bg-gold hover:text-white"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" /> Tentar novamente
          </button>
        </div>
      )}

      {!loading && !result?.error && items.length === 0 && (
        <p className="mx-auto mt-4 max-w-md rounded-2xl border border-sand bg-white/70 p-8 text-center text-sm text-ink-soft">
          {search ? `Nenhum perfume encontrado para “${search}”.` : 'Nossa vitrine online está sendo preparada. Fale com a gente no WhatsApp!'}
        </p>
      )}

      {hasMore && (
        <div className="mt-10 flex flex-col items-center gap-3">
          {moreError && (
            <p role="alert" className="text-sm text-red-700">
              {moreError}
            </p>
          )}
          <button
            type="button"
            onClick={loadMore}
            disabled={loadingMore}
            className="inline-flex h-12 items-center rounded-full border border-gold px-8 text-xs font-semibold uppercase tracking-[0.25em] text-gold-dark transition hover:bg-gold hover:text-white disabled:opacity-60"
          >
            {loadingMore ? 'Carregando…' : 'Ver mais perfumes'}
          </button>
        </div>
      )}
    </section>
  );
}
