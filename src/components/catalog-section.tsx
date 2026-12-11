'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { BRAND_PARAM } from '@/lib/brand';
import { Catalog } from './catalog';

function CatalogFromParams() {
  const brand = (useSearchParams().get(BRAND_PARAM) ?? '').slice(0, 100);
  // A new brand link starts a fresh search.
  return <Catalog key={brand} initialQuery={brand} />;
}

/** The catalog, pre-filtered by `?marca=` when the buyer comes from the brands section. */
export function CatalogSection() {
  return (
    <Suspense fallback={<Catalog />}>
      <CatalogFromParams />
    </Suspense>
  );
}
