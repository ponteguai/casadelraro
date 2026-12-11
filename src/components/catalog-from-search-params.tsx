'use client';

import { useSearchParams } from 'next/navigation';
import { Catalog } from './catalog';

/** The full catalog, starting from `?q=` (home page search, shared links), `?tag=` and `?marca=` (brands outside the curated list). */
export function CatalogFromSearchParams() {
  const params = useSearchParams();
  const q = (params.get('q') ?? '').slice(0, 100);
  const tag = (params.get('tag') ?? '').slice(0, 40);
  const marca = (params.get('marca') ?? '').trim().slice(0, 80);
  if (marca) {
    return (
      <Catalog
        key={marca}
        brand={{ name: marca, fallbackQuery: marca }}
        eyebrow="Marca"
        title={marca}
        headingLevel="h1"
        hideSearch
        emptyMessage={`Ainda não temos perfumes ${marca} na vitrine online.`}
      />
    );
  }
  return <Catalog initialQuery={q} initialTag={tag} eyebrow="Coleção" title="Todos os perfumes" headingLevel="h1" showTagFilters syncQueryParam />;
}
