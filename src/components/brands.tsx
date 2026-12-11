import Link from 'next/link';
import { BRAND_PARAM, BRANDS } from '@/lib/brand';
import { Ornament } from './ornament';

function BrandCards({ duplicate = false }: { duplicate?: boolean }) {
  return (
    <ul className="flex shrink-0 gap-4 pr-4 sm:gap-5 sm:pr-5" aria-hidden={duplicate || undefined} data-duplicate={duplicate || undefined}>
      {BRANDS.map((brand) => (
        <li key={brand.name} className="w-56 shrink-0 sm:w-64">
          <Link
            href={`/?${BRAND_PARAM}=${encodeURIComponent(brand.query)}#perfumes`}
            tabIndex={duplicate ? -1 : undefined}
            className="bg-marble group/card flex h-32 flex-col items-center justify-center gap-3 rounded-2xl border border-sand px-4 text-center text-ink transition hover:border-gold hover:shadow-[0_18px_40px_-24px_rgba(125,93,34,0.55)] sm:h-40"
          >
            <span className={brand.className}>{brand.name}</span>
            <span className="text-[10px] font-semibold uppercase tracking-[0.3em] text-gold-dark opacity-70 transition group-hover/card:opacity-100">
              Ver perfumes
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function Brands() {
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
        <div className="brand-marquee-track flex w-max" style={{ animationDuration: `${BRANDS.length * 5}s` }}>
          <BrandCards />
          <BrandCards duplicate />
        </div>
      </div>

      <p className="mt-6 px-4 text-center text-xs text-ink-soft">
        Procura outra marca? Use a busca abaixo ou fale com a gente no WhatsApp.
      </p>
    </section>
  );
}
