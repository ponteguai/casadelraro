import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { SiteBrand } from '@/lib/site-brands';
import { Ornament } from './ornament';

export function BrandCard({ brand, tabIndex, showCount = false }: { brand: SiteBrand; tabIndex?: number; showCount?: boolean }) {
  return (
    <Link
      href={`/marcas/${brand.slug}`}
      tabIndex={tabIndex}
      className="bg-marble group/card flex h-32 flex-col items-center justify-center gap-3 rounded-2xl border border-sand px-4 text-center text-ink transition hover:border-gold hover:shadow-[0_18px_40px_-24px_rgba(125,93,34,0.55)] sm:h-40"
    >
      <span className={brand.className}>{brand.name}</span>
      <span className="text-[10px] font-semibold uppercase tracking-[0.3em] text-gold-dark opacity-70 transition group-hover/card:opacity-100">
        {showCount && brand.productCount !== null ? `Ver ${brand.productCount} ${brand.productCount === 1 ? 'perfume' : 'perfumes'}` : 'Ver perfumes'}
      </span>
    </Link>
  );
}

function MarqueeRow({ brands, duplicate = false }: { brands: SiteBrand[]; duplicate?: boolean }) {
  return (
    <ul className="flex shrink-0 gap-4 pr-4 sm:gap-5 sm:pr-5" aria-hidden={duplicate || undefined} data-duplicate={duplicate || undefined}>
      {brands.map((brand) => (
        <li key={brand.slug} className="w-56 shrink-0 sm:w-64">
          <BrandCard brand={brand} tabIndex={duplicate ? -1 : undefined} />
        </li>
      ))}
    </ul>
  );
}

/** Home page carousel of every brand. */
export function BrandsCarousel({ brands }: { brands: SiteBrand[] }) {
  return (
    <section id="marcas" aria-labelledby="marcas-title" className="scroll-mt-24 pt-16 sm:pt-24">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-3 px-4 text-center sm:px-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.4em] text-gold">Marcas</p>
        <h2 id="marcas-title" className="font-display text-4xl text-ink sm:text-5xl">
          As grandes casas da perfumaria
        </h2>
        <Ornament className="mt-2" />
      </div>

      {/* Infinite marquee: the second copy only closes the loop. Pauses on hover/focus; static and scrollable for reduced motion. */}
      <div className="brand-marquee mt-10 py-2">
        <div className="brand-marquee-track flex w-max" style={{ animationDuration: `${Math.max(brands.length, 6) * 5}s` }}>
          <MarqueeRow brands={brands} />
          <MarqueeRow brands={brands} duplicate />
        </div>
      </div>

      <div className="mt-8 text-center">
        <Link
          href="/marcas"
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-gold-dark underline-offset-8 hover:underline"
        >
          Ver todas as marcas <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

/** Grid of every brand, for the /marcas page. */
export function BrandsGrid({ brands }: { brands: SiteBrand[] }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
      {brands.map((brand) => (
        <li key={brand.slug}>
          <BrandCard brand={brand} showCount />
        </li>
      ))}
    </ul>
  );
}
