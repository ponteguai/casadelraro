import Link from 'next/link';
import { ArrowRight, Award, Gem, MapPin, MessageCircle, Search, Truck } from 'lucide-react';
import { BrandsCarousel } from '@/components/brands-list';
import { Monogram } from '@/components/monogram';
import { Ornament } from '@/components/ornament';
import { BRAND, whatsappLink } from '@/lib/brand';
import { loadSiteBrands } from '@/lib/site-brands';

const HIGHLIGHTS = [
  { icon: Award, title: `+${BRAND.yearsOfTradition} anos`, text: 'de tradição no Paraguai' },
  { icon: Gem, title: 'Importados', text: 'perfumes originais das grandes casas' },
  { icon: Truck, title: 'Todo o Brasil', text: 'enviamos para todos os estados' },
  { icon: MapPin, title: 'Loja física', text: BRAND.address },
];

// The brands carousel follows the catalog (API facets) within five minutes
export const revalidate = 300;

export default async function HomePage() {
  const brands = await loadSiteBrands();
  return (
    <>
      <section className="bg-marble relative overflow-hidden border-b border-sand/70">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 md:grid-cols-[1.1fr_0.9fr] md:py-24">
          <div className="text-center md:text-left">
            <p className="text-[11px] font-semibold uppercase tracking-[0.45em] text-gold-dark">Atacado e varejo</p>
            <h1 className="mt-5 font-display text-5xl font-medium leading-[1.05] text-ink sm:text-6xl lg:text-7xl">
              O raro, <span className="text-gold-gradient italic">perto de você.</span>
            </h1>
            <p className="mx-auto mt-6 max-w-md text-base leading-relaxed text-ink-soft md:mx-0">
              Perfumes importados com mais de {BRAND.yearsOfTradition} anos de tradição no Paraguai. Escolha seu perfume e receba em
              qualquer lugar do Brasil.
            </p>
            <div className="mt-9 flex flex-col items-center gap-3 sm:flex-row md:justify-start sm:justify-center">
              <Link
                href="/perfumes"
                className="bg-gold-gradient inline-flex h-13 items-center rounded-full px-9 text-xs font-semibold uppercase tracking-[0.25em] text-white shadow-[0_12px_30px_-12px_rgba(125,93,34,0.8)] transition hover:brightness-110"
              >
                Ver perfumes
              </Link>
              <a
                href={whatsappLink('Olá! Vim pelo site da Casa del Raro e quero saber sobre compras no atacado.')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-13 items-center gap-2 rounded-full border border-ink/80 px-7 text-xs font-semibold uppercase tracking-[0.2em] text-ink transition hover:bg-ink hover:text-ivory"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" /> Atacado no WhatsApp
              </a>
            </div>
          </div>

          <div className="relative mx-auto w-64 sm:w-80 md:w-full md:max-w-sm">
            <div className="absolute inset-0 -z-0 rounded-full bg-gold-light/30 blur-3xl" aria-hidden="true" />
            <Monogram
              title={`Monograma ${BRAND.name}`}
              className="relative aspect-square w-full rounded-full drop-shadow-[0_30px_40px_rgba(23,19,14,0.25)]"
            />
          </div>
        </div>
      </section>

      <section aria-label="Diferenciais" className="border-b border-sand/70 bg-ivory">
        <ul className="mx-auto grid max-w-6xl grid-cols-2 gap-px bg-sand/60 md:grid-cols-4">
          {HIGHLIGHTS.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex flex-col items-center gap-2 bg-ivory px-4 py-7 text-center">
              <Icon className="h-5 w-5 text-gold" aria-hidden="true" />
              <p className="font-display text-xl text-ink">{title}</p>
              <p className="text-xs leading-relaxed text-ink-soft">{text}</p>
            </li>
          ))}
        </ul>
      </section>

      <BrandsCarousel brands={brands} />

      <section aria-labelledby="busca-title" className="mx-auto mt-16 max-w-6xl px-4 sm:mt-24 sm:px-6">
        <div className="rounded-3xl bg-ink px-6 py-14 text-center text-ivory sm:px-16">
          <p className="text-[11px] font-semibold uppercase tracking-[0.4em] text-gold-light">Coleção</p>
          <h2 id="busca-title" className="mt-3 font-display text-4xl sm:text-5xl">
            Encontre o seu perfume
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-sand/80">
            Uma seleção com mais de cem fragrâncias importadas. Busque pelo nome ou pela marca.
          </p>
          <form action="/perfumes" method="get" role="search" className="mx-auto mt-8 flex max-w-xl flex-col gap-3 sm:flex-row">
            <label htmlFor="busca-home" className="sr-only">
              Buscar perfume
            </label>
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-5 top-1/2 h-4 w-4 -translate-y-1/2 text-gold-light" aria-hidden="true" />
              <input
                id="busca-home"
                name="q"
                type="search"
                maxLength={100}
                autoComplete="off"
                placeholder="Ex.: Sauvage, Baccarat, Lattafa"
                className="h-13 w-full rounded-full border border-gold/40 bg-white/5 pl-12 pr-5 text-sm text-ivory outline-none transition placeholder:text-sand/50 focus:border-gold-light"
              />
            </div>
            <button
              type="submit"
              className="bg-gold-gradient h-13 rounded-full px-8 text-xs font-semibold uppercase tracking-[0.25em] text-white transition hover:brightness-110"
            >
              Buscar
            </button>
          </form>
          <Link
            href="/perfumes"
            className="mt-6 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-gold-light underline-offset-8 hover:underline"
          >
            Ver todos os perfumes <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      <section id="sobre" aria-labelledby="sobre-title" className="mx-auto mt-24 max-w-6xl scroll-mt-24 px-4 sm:px-6">
        <div className="bg-marble overflow-hidden rounded-3xl border border-sand px-6 py-14 text-center sm:px-16">
          <p className="text-[11px] font-semibold uppercase tracking-[0.4em] text-gold">A Casa</p>
          <h2 id="sobre-title" className="mt-3 font-display text-4xl text-ink sm:text-5xl">
            Tradição que se sente no ar
          </h2>
          <Ornament className="mt-6" />
          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-ink-soft">
            Há mais de {BRAND.yearsOfTradition} anos a {BRAND.name} reúne perfumes importados no Paraguai, atendendo clientes no
            atacado e no varejo. Visite nossa loja na {BRAND.address} ou compre pelo site e receba em casa, em qualquer lugar do
            Brasil.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a
              href={whatsappLink('Olá! Vim pelo site da Casa del Raro.')}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center gap-2 rounded-full bg-ink px-7 text-xs font-semibold uppercase tracking-[0.2em] text-ivory transition hover:bg-gold-dark"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" /> Falar com a Casa
            </a>
            <a
              href={BRAND.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center rounded-full border border-gold px-7 text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark transition hover:bg-gold hover:text-white"
            >
              Seguir @{BRAND.instagram}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
