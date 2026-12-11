'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { RefreshCw, Search } from 'lucide-react';
import {
  errorMessage,
  getFacets,
  isAbortError,
  listProductsPage,
  supportsBrandFilters,
  type FacetCount,
  type ListOptions,
  type Product,
  type ProductPage,
} from '@/lib/storefront';
import { matchFacetBrand } from '@/lib/brand';
import { ProductCard, ProductCardSkeleton } from './product-card';

const PAGE_SIZE = 24;
const MAX_TAG_CHIPS = 12;

interface Result {
  key: string;
  items: Product[];
  total: number | null;
  /** Fallback when the API does not send X-Total-Count: a full page means there may be more. */
  lastPageFull: boolean;
  error: string | null;
}

export interface CatalogProps {
  /** Search term the list starts with (from `?q=`). */
  initialQuery?: string;
  /** Tag selected when the list starts (from `?tag=`). */
  initialTag?: string;
  /** Brand selected in the brand filter when the list starts (from `?marca=`, the catalog's spelling). */
  initialBrand?: string;
  /**
   * Only this brand: the API's brand filter, or a name search on API versions without brands. `exact` means `name` is
   * already the catalog's spelling (from the facets), so it is used as is.
   */
  brand?: { name: string; fallbackQuery: string; exact?: boolean };
  eyebrow?: string;
  title?: string;
  /** The page's main heading (h1) or a section heading (h2). */
  headingLevel?: 'h1' | 'h2';
  /** Brand pages show a fixed list: no search box, no "for <term>" in the count. */
  hideSearch?: boolean;
  /** Filter chips built from the store's tags and a brand selector (shown only when the API offers them). */
  showTagFilters?: boolean;
  /** Text when nothing matches and there is no search term to quote. */
  emptyMessage?: string;
  /** Keep the search, tag and brand in the page URL (`?q=`, `?tag=`, `?marca=`) so the list can be shared and survives a reload. */
  syncQueryParam?: boolean;
}

export function Catalog({
  initialQuery = '',
  initialTag = '',
  initialBrand = '',
  brand,
  eyebrow = 'Coleção',
  title = 'Nossos perfumes',
  headingLevel = 'h2',
  hideSearch = false,
  showTagFilters = false,
  emptyMessage = 'Nossa vitrine online está sendo preparada. Fale com a gente no WhatsApp!',
  syncQueryParam = false,
}: CatalogProps) {
  const [query, setQuery] = useState(initialQuery);
  const [search, setSearch] = useState(initialQuery.trim());
  const [tag, setTag] = useState(initialTag.trim().toLowerCase());
  const [selectedBrand, setSelectedBrand] = useState(initialBrand.trim());
  const [tagChips, setTagChips] = useState<FacetCount[]>([]);
  const [brandOptions, setBrandOptions] = useState<FacetCount[]>([]);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const [moreError, setMoreError] = useState<string | null>(null);
  const moreController = useRef<AbortController | null>(null);
  // How the brand filter is applied: resolved once from the facets (the owner's spelling), then reused for "load more"
  const brandMode = useRef<{ kind: 'unresolved' } | { kind: 'api'; name: string } | { kind: 'none' } | { kind: 'name' }>(
    brand?.exact ? { kind: 'api', name: brand.name } : { kind: 'unresolved' },
  );
  const brandName = brand?.name;
  const brandFallback = brand?.fallbackQuery;

  useEffect(() => {
    const timer = setTimeout(() => setSearch(query.trim()), 350);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    if (!syncQueryParam) return;
    const url = new URL(window.location.href);
    const wanted: [string, string][] = [['q', search], ['tag', tag], ['marca', selectedBrand]];
    if (wanted.every(([name, value]) => (url.searchParams.get(name) ?? '') === value)) return;
    for (const [name, value] of wanted) {
      if (value) url.searchParams.set(name, value);
      else url.searchParams.delete(name);
    }
    window.history.replaceState(window.history.state, '', url);
  }, [search, tag, selectedBrand, syncQueryParam]);

  useEffect(() => {
    if (!showTagFilters) return;
    const controller = new AbortController();
    getFacets({ signal: controller.signal })
      .then((facets) => {
        setTagChips(facets?.tags.slice(0, MAX_TAG_CHIPS) ?? []);
        setBrandOptions([...(facets?.brands ?? [])].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')));
      })
      .catch(() => {
        setTagChips([]);
        setBrandOptions([]);
      });
    return () => controller.abort();
  }, [showTagFilters]);

  const fetchPage = useCallback(
    async (offset: number, signal: AbortSignal): Promise<ProductPage> => {
      const base: ListOptions = {
        q: search || undefined,
        tags: tag ? [tag] : undefined,
        brand: selectedBrand || undefined,
        limit: PAGE_SIZE,
        offset,
      };
      if (!brandName || !brandFallback) return listProductsPage(base, { signal });
      const byName = () => listProductsPage({ ...base, q: brandFallback, tags: undefined, brand: undefined }, { signal });

      if (brandMode.current.kind === 'unresolved') {
        const facets = await getFacets({ signal }).catch((error: unknown) => {
          if (isAbortError(error)) throw error;
          return null;
        });
        if (facets === null) brandMode.current = { kind: 'name' };
        else {
          const match = matchFacetBrand(facets.brands, { name: brandName, query: brandFallback });
          brandMode.current = match ? { kind: 'api', name: match } : { kind: 'none' };
        }
      }

      const mode = brandMode.current;
      if (mode.kind === 'none') return { items: [], total: 0 };
      if (mode.kind !== 'api') return byName();
      const page = await listProductsPage({ ...base, brand: mode.name }, { signal });
      if (supportsBrandFilters(page)) return page;
      brandMode.current = { kind: 'name' };
      return byName();
    },
    [search, tag, selectedBrand, brandName, brandFallback],
  );

  const key = `${search}\u0000${tag}\u0000${selectedBrand}\u0000${attempt}`;
  const loading = result?.key !== key;

  useEffect(() => {
    const controller = new AbortController();
    moreController.current?.abort();
    fetchPage(0, controller.signal)
      .then((page) =>
        setResult({ key, items: page.items, total: page.total, lastPageFull: page.items.length === PAGE_SIZE, error: null }),
      )
      .catch((error: unknown) => {
        if (isAbortError(error)) return;
        setResult({ key, items: [], total: null, lastPageFull: false, error: errorMessage(error) });
      });
    return () => controller.abort();
  }, [key, fetchPage]);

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
      const page = await fetchPage(result.items.length, controller.signal);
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

  const Heading = headingLevel;
  const quoted = search && !hideSearch ? ` para “${search}”` : '';
  const chips = tag && !tagChips.some((chip) => chip.name === tag) ? [{ name: tag, productCount: 0 }, ...tagChips] : tagChips;

  return (
    <section id="perfumes" aria-labelledby="perfumes-title" className="mx-auto max-w-6xl scroll-mt-24 px-4 sm:px-6">
      <div className="flex flex-col items-center gap-3 text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.4em] text-gold">{eyebrow}</p>
        <Heading id="perfumes-title" className="font-display text-4xl text-ink sm:text-5xl">
          {title}
        </Heading>
      </div>

      {!hideSearch && (
        <div className="mx-auto mt-8 flex max-w-2xl flex-col gap-3 sm:flex-row">
          <label htmlFor="busca" className="sr-only">
            Buscar perfume
          </label>
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-5 top-1/2 h-4 w-4 -translate-y-1/2 text-gold-dark" aria-hidden="true" />
            <input
              id="busca"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar por nome ou marca (ex.: Sauvage, Creed)"
              maxLength={100}
              autoComplete="off"
              className="h-13 w-full rounded-full border border-sand bg-white/80 pl-12 pr-5 text-sm shadow-inner outline-none transition placeholder:text-ink-soft/60 focus:border-gold"
            />
          </div>
          {(brandOptions.length > 0 || selectedBrand) && (
            <>
              <label htmlFor="marca" className="sr-only">
                Filtrar por marca
              </label>
              <select
                id="marca"
                value={selectedBrand}
                onChange={(event) => setSelectedBrand(event.target.value)}
                className="h-13 rounded-full border border-sand bg-white/80 px-5 text-sm outline-none transition focus:border-gold sm:w-56"
              >
                <option value="">Todas as marcas</option>
                {selectedBrand && !brandOptions.some((option) => option.name === selectedBrand) && (
                  <option value={selectedBrand}>{selectedBrand}</option>
                )}
                {brandOptions.map((option) => (
                  <option key={option.name} value={option.name}>
                    {option.name} ({option.productCount})
                  </option>
                ))}
              </select>
            </>
          )}
        </div>
      )}

      {chips.length > 0 && (
        <div className="mx-auto mt-6 flex max-w-3xl flex-wrap justify-center gap-2" role="group" aria-label="Filtrar por categoria">
          {[{ name: '', productCount: 0 }, ...chips].map((chip) => {
            const active = chip.name === tag;
            return (
              <button
                key={chip.name || 'todos'}
                type="button"
                aria-pressed={active}
                onClick={() => setTag(chip.name)}
                className={`h-9 rounded-full border px-4 text-[11px] font-semibold uppercase tracking-[0.18em] transition ${active ? 'border-gold bg-gold text-white' : 'border-sand bg-white/70 text-ink-soft hover:border-gold hover:text-gold-dark'}`}
              >
                {chip.name || 'Todos'}
              </button>
            );
          })}
        </div>
      )}

      <p className="mt-6 text-center text-xs uppercase tracking-[0.2em] text-ink-soft" aria-live="polite">
        {!loading && !result?.error && total !== null
          ? `${total} ${total === 1 ? 'perfume' : 'perfumes'}${quoted}${selectedBrand ? ` · ${selectedBrand}` : ''}${tag ? ` · ${tag}` : ''}`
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
          {quoted || tag || selectedBrand
            ? `Nenhum perfume encontrado${quoted}${selectedBrand ? ` de ${selectedBrand}` : ''}${tag ? ` em “${tag}”` : ''}.`
            : emptyMessage}
        </p>
      )}

      {hasMore && (
        <div className="mt-10 flex flex-col items-center gap-3">
          {moreError && (
            <p role="alert" className="text-sm text-red-700">
              {moreError}
            </p>
          )}
          <p className="text-xs text-ink-soft">
            Mostrando {items.length}
            {total !== null ? ` de ${total}` : ''}
          </p>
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
