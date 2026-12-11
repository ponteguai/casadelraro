'use client';

import { useSearchParams } from 'next/navigation';
import { Catalog } from './catalog';

/** The full catalog, starting from `?q=` (the home page search and shared links). */
export function CatalogFromSearchParams() {
  const q = (useSearchParams().get('q') ?? '').slice(0, 100);
  return <Catalog initialQuery={q} eyebrow="Coleção" title="Todos os perfumes" headingLevel="h1" syncQueryParam />;
}
