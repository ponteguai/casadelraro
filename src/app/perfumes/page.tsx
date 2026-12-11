import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Catalog } from '@/components/catalog';
import { CatalogFromSearchParams } from '@/components/catalog-from-search-params';

export const metadata: Metadata = {
  title: 'Perfumes',
  description: 'Todos os perfumes importados da Casa del Raro, com busca por nome ou marca e envio para todo o Brasil.',
  alternates: { canonical: '/perfumes' },
};

export default function PerfumesPage() {
  return (
    <div className="py-14 sm:py-20">
      <Suspense fallback={<Catalog eyebrow="Coleção" title="Todos os perfumes" headingLevel="h1" />}>
        <CatalogFromSearchParams />
      </Suspense>
    </div>
  );
}
