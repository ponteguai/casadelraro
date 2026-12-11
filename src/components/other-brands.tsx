'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { curatedBrandFor } from '@/lib/brand';
import { getFacets, type FacetCount } from '@/lib/storefront';

/** Brands in the store catalog that are not in the curated list (read from the API's facets). */
export function OtherBrands() {
  const [brands, setBrands] = useState<FacetCount[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    getFacets({ signal: controller.signal })
      .then((facets) => setBrands((facets?.brands ?? []).filter((brand) => !curatedBrandFor(brand.name))))
      .catch(() => setBrands([]));
    return () => controller.abort();
  }, []);

  if (brands.length === 0) return null;
  return (
    <section aria-labelledby="outras-marcas" className="mt-14">
      <h2 id="outras-marcas" className="text-center font-display text-3xl text-ink">
        Outras marcas
      </h2>
      <ul className="mt-6 flex flex-wrap justify-center gap-3">
        {brands.map((brand) => (
          <li key={brand.name}>
            <Link
              href={`/perfumes?marca=${encodeURIComponent(brand.name)}`}
              className="inline-flex h-11 items-center gap-2 rounded-full border border-sand bg-white/70 px-5 text-xs font-semibold uppercase tracking-[0.2em] text-ink transition hover:border-gold hover:text-gold-dark"
            >
              {brand.name}
              <span className="text-[10px] text-ink-soft">{brand.productCount}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
