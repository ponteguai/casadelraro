import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProductDetail } from '@/components/product-detail';
import { BRAND } from '@/lib/brand';
import { StorefrontError, getProduct, type Product } from '@/lib/storefront';

type Params = Promise<{ id: string }>;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** null when the API could not be reached from the server: the browser then loads the product itself. */
async function loadProduct(id: string): Promise<Product | null> {
  if (!UUID.test(id)) notFound();
  try {
    return await getProduct(id, { next: { revalidate: 30 } });
  } catch (error) {
    if (error instanceof StorefrontError && error.status === 404) notFound();
    return null;
  }
}

function summary(text: string | null): string {
  if (!text) return BRAND.description;
  const clean = text.replace(/\s+/g, ' ').trim();
  return clean.length > 160 ? clean.slice(0, 157) + '…' : clean;
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const product = await loadProduct(id);
  if (!product) return { title: 'Perfume' };
  return {
    title: product.name,
    description: summary(product.description),
    alternates: { canonical: '/produto/' + encodeURIComponent(product.id) },
    openGraph: {
      title: product.name,
      description: summary(product.description),
      images: product.imageUrls.slice(0, 1).map((url) => ({ url, alt: product.name })),
    },
  };
}

function jsonLd(product: Product): string {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    sku: product.sku,
    description: product.description ?? undefined,
    image: product.imageUrls,
    offers: {
      '@type': 'Offer',
      priceCurrency: product.currency,
      price: (product.priceCents / 100).toFixed(2),
      availability: 'https://schema.org/InStock',
      url: BRAND.siteUrl + '/produto/' + encodeURIComponent(product.id),
    },
  };
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

export default async function ProductPage({ params }: { params: Params }) {
  const { id } = await params;
  const product = await loadProduct(id);
  return (
    <>
      {product && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(product) }} />}
      <ProductDetail id={id} initial={product} />
    </>
  );
}
