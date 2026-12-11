import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { Catalog } from '@/components/catalog';
import { BRANDS, brandSlug } from '@/lib/brand';
import { loadSiteBrands, resolveBrandPage } from '@/lib/site-brands';

type Params = Promise<{ slug: string }>;

// Curated brands are prerendered; brands added later in the catalog get their page on first visit
export const revalidate = 300;
export const dynamicParams = true;

export function generateStaticParams() {
  return BRANDS.map((brand) => ({ slug: brandSlug(brand.name) }));
}

async function brandFor(params: Params) {
  const { slug } = await params;
  return resolveBrandPage(await loadSiteBrands(), slug);
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const brand = await brandFor(params);
  if (!brand) return {};
  return {
    title: `Perfumes ${brand.name}`,
    description: `Perfumes ${brand.name} importados, no atacado e no varejo, com envio para todo o Brasil.`,
    alternates: { canonical: '/marcas/' + brand.slug },
  };
}

export default async function BrandPage({ params }: { params: Params }) {
  const brand = await brandFor(params);
  if (!brand) notFound();

  return (
    <div className="py-10 sm:py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Link href="/marcas" className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-ink-soft hover:text-gold-dark">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Todas as marcas
        </Link>
      </div>
      <div className="mt-6">
        <Catalog
          brand={{ name: brand.apiName ?? brand.name, fallbackQuery: brand.query, exact: brand.apiName !== null }}
          eyebrow="Marca"
          title={brand.name}
          headingLevel="h1"
          hideSearch
          emptyMessage={`Ainda não temos perfumes ${brand.name} na vitrine online. Fale com a gente no WhatsApp: podemos ter na loja!`}
        />
      </div>
      <p className="mt-10 text-center text-sm text-ink-soft">
        <Link href="/perfumes" className="font-semibold text-gold-dark underline underline-offset-4">
          Ver todos os perfumes
        </Link>
      </p>
    </div>
  );
}

