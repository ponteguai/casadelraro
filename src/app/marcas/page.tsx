import type { Metadata } from 'next';
import Link from 'next/link';
import { MessageCircle } from 'lucide-react';
import { BrandsGrid } from '@/components/brands-list';
import { Ornament } from '@/components/ornament';
import { BRANDS, whatsappLink } from '@/lib/brand';
import { loadSiteBrands } from '@/lib/site-brands';

export const metadata: Metadata = {
  title: 'Marcas',
  description: `Perfumes importados de ${BRANDS.length} grandes casas: ${BRANDS.map((brand) => brand.name).join(', ')}.`,
  alternates: { canonical: '/marcas' },
};

export const revalidate = 300;

export default async function BrandsPage() {
  const brands = await loadSiteBrands();
  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
      <div className="flex flex-col items-center gap-3 text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.4em] text-gold">Marcas</p>
        <h1 className="font-display text-4xl text-ink sm:text-6xl">As grandes casas da perfumaria</h1>
        <Ornament className="mt-2" />
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-soft">
          Escolha uma marca para ver os perfumes disponíveis, ou procure pelo nome em{' '}
          <Link href="/perfumes" className="font-semibold text-gold-dark underline underline-offset-4">
            todos os perfumes
          </Link>
          .
        </p>
      </div>

      <div className="mt-12">
        <BrandsGrid brands={brands} />
      </div>

      <p className="mt-10 text-center text-sm text-ink-soft">
        Procura outra marca?{' '}
        <a
          href={whatsappLink('Olá! Vocês trabalham com a marca ')}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-semibold text-gold-dark underline underline-offset-4"
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" /> Pergunte no WhatsApp
        </a>
      </p>
    </div>
  );
}
