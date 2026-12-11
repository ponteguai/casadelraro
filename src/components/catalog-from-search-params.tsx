'use client';

import { useSearchParams } from 'next/navigation';
import { Catalog } from './catalog';

/** The full catalog, starting from `?q=` (home page search, shared links), `?tag=` and `?marca=` (the catalog's brand spelling). */
export function CatalogFromSearchParams() {
  const params = useSearchParams();
  const q = (params.get('q') ?? '').slice(0, 100);
  const tag = (params.get('tag') ?? '').slice(0, 40);
  const marca = (params.get('marca') ?? '').trim().slice(0, 80);
  return (
    <Catalog
      initialQuery={q}
      initialTag={tag}
      initialBrand={marca}
      eyebrow="Coleção"
      title="Todos os perfumes"
      headingLevel="h1"
      showTagFilters
      syncQueryParam
    />
  );
}
