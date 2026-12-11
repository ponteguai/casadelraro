import Link from 'next/link';
import { BRAND_PARAM, BRANDS } from '@/lib/brand';
import { Ornament } from './ornament';

export function Brands() {
  return (
    <section id="marcas" aria-labelledby="marcas-title" className="mx-auto max-w-6xl scroll-mt-24 px-4 pt-16 sm:px-6 sm:pt-24">
      <div className="flex flex-col items-center gap-3 text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.4em] text-gold">Marcas</p>
        <h2 id="marcas-title" className="font-display text-4xl text-ink sm:text-5xl">
          As grandes casas da perfumaria
        </h2>
        <Ornament className="mt-2" />
      </div>

      <ul className="mt-10 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3">
        {BRANDS.map((brand) => (
          <li key={brand.name}>
            <Link
              href={`/?${BRAND_PARAM}=${encodeURIComponent(brand.query)}#perfumes`}
              className="bg-marble group flex h-32 flex-col items-center justify-center gap-3 rounded-2xl border border-sand px-3 text-center text-ink transition hover:-translate-y-0.5 hover:border-gold hover:shadow-[0_18px_40px_-24px_rgba(125,93,34,0.55)] sm:h-40"
            >
              <span className={brand.className}>{brand.name}</span>
              <span className="text-[10px] font-semibold uppercase tracking-[0.3em] text-gold-dark opacity-70 transition group-hover:opacity-100">
                Ver perfumes
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-center text-xs text-ink-soft">
        Procura outra marca? Use a busca abaixo ou fale com a gente no WhatsApp.
      </p>
    </section>
  );
}
