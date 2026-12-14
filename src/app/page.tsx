import Link from 'next/link';
import { ArrowRight, Award, Gem, MessageCircle, Truck } from 'lucide-react';
import { BrandsCarousel } from '@/components/brands-list';
import { HeroCarousel, type HeroSlide } from '@/components/hero-carousel';
import { Monogram } from '@/components/monogram';
import { Ornament } from '@/components/ornament';
import { ProductCard } from '@/components/product-card';
import { ScrollRow } from '@/components/scroll-row';
import { BRAND, whatsappLink } from '@/lib/brand';
import { loadBanners, loadHomeProducts, productSlideCount } from '@/lib/home';
import { loadSiteBrands, showcaseBrands } from '@/lib/site-brands';
import { formatBRL, type Product } from '@/lib/storefront';

const HIGHLIGHTS = [
  { icon: Award, title: `+${BRAND.yearsOfTradition} anos`, text: 'de tradição no Paraguai' },
  { icon: Gem, title: 'Importados', text: 'perfumes originais das grandes casas' },
  { icon: Truck, title: 'Todo o Brasil', text: 'enviamos para todos os estados' },
];

// Brands and highlighted products follow the catalog (API) within five minutes
export const revalidate = 300;

function toSlide(product: Product): HeroSlide {
  return {
    kind: 'product',
    id: product.id,
    href: '/produto/' + encodeURIComponent(product.id),
    name: product.name,
    brand: product.brand ?? null,
    price: formatBRL(product.priceCents),
    imageUrl: product.imageUrls[0]!,
  };
}

/** The home hero while the catalog has no highlighted product with a photo (or the API is unreachable). */
function TextHero() {
  return (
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
          <div className="mt-9 flex flex-col items-center gap-3 sm:flex-row sm:justify-center md:justify-start">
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
  );
}

export default async function HomePage() {
  // The number of banners decides how many product slides fit next to them
  const banners = await loadBanners();
  const [siteBrands, { hero, featured }] = await Promise.all([loadSiteBrands(), loadHomeProducts(productSlideCount(banners.length))]);
  const brands = showcaseBrands(siteBrands);
  const slides: HeroSlide[] = [...banners.map((banner): HeroSlide => ({ kind: 'banner', banner })), ...hero.map(toSlide)];
  return (
    <>
      {slides.length > 0 ? (
        <>
          <h1 className="sr-only">{BRAND.name}: perfumes importados no atacado e no varejo</h1>
          <HeroCarousel slides={slides} />
        </>
      ) : (
        <TextHero />
      )}

      <section aria-label="Diferenciais" className="border-b border-sand/70 bg-ivory">
        <ul className="mx-auto grid max-w-6xl grid-cols-1 gap-px bg-sand/60 sm:grid-cols-3">
          {HIGHLIGHTS.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex flex-col items-center gap-2 bg-ivory px-4 py-7 text-center">
              <Icon className="h-5 w-5 text-gold" aria-hidden="true" />
              <p className="font-display text-xl text-ink">{title}</p>
              <p className="text-xs leading-relaxed text-ink-soft">{text}</p>
            </li>
          ))}
        </ul>
      </section>

      {featured.length >= 3 && (
        <section id="destaques" aria-labelledby="destaques-title" className="mx-auto mt-16 max-w-6xl scroll-mt-24 px-4 sm:mt-24 sm:px-6">
          <div className="flex flex-col items-center gap-3 text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.4em] text-gold">Seleção da Casa</p>
            <h2 id="destaques-title" className="font-display text-4xl text-ink sm:text-5xl">
              Em destaque
            </h2>
            <Ornament className="mt-2" />
          </div>
          <div className="mt-10">
            <ScrollRow label="Perfumes em destaque">
              {featured.map((product, position) => (
                <li key={product.id} className="w-60 shrink-0 snap-start sm:w-64">
                  <ProductCard product={product} priority={position < 2} />
                </li>
              ))}
            </ScrollRow>
          </div>
          <div className="mt-6 text-center">
            <Link
              href="/perfumes"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-gold-dark underline-offset-8 hover:underline"
            >
              Ver todos os perfumes <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      )}

      <BrandsCarousel brands={brands} />

      <section aria-labelledby="atacado-title" className="mx-auto mt-16 max-w-6xl px-4 sm:mt-24 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl bg-ink px-6 py-14 text-center text-ivory ring-1 ring-gold/40 sm:px-16">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgb(176_138_62/0.3),transparent_65%)]" aria-hidden="true" />
          <div className="relative">
            <p className="text-[11px] font-semibold uppercase tracking-[0.4em] text-gold-light">Atacado</p>
            <h2 id="atacado-title" className="mt-3 font-display text-4xl sm:text-5xl">
              Compra no atacado?
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-sand/80">
              Fale direto com a Casa pelo WhatsApp e receba atendimento para o seu pedido de revenda.
            </p>
            <a
              href={whatsappLink('Olá! Vim pelo site da Casa del Raro e quero saber sobre compras no atacado.')}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-gold-gradient mt-8 inline-flex h-13 items-center gap-2 rounded-full px-9 text-xs font-semibold uppercase tracking-[0.25em] text-white transition hover:brightness-110"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" /> Falar no WhatsApp
            </a>
          </div>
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
            atacado e no varejo. Compre pelo site e receba em casa, em qualquer lugar do Brasil.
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
