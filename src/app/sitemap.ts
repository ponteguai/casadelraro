import type { MetadataRoute } from 'next';
import { BRAND } from '@/lib/brand';
import { loadSiteBrands } from '@/lib/site-brands';
import { listProductsPage, type Product } from '@/lib/storefront';

export const revalidate = 3600;

const PAGE = 100;
const MAX_PRODUCTS = 2000;

async function allProducts(): Promise<Product[]> {
  const products: Product[] = [];
  try {
    while (products.length < MAX_PRODUCTS) {
      const page = await listProductsPage({ limit: PAGE, offset: products.length }, { next: { revalidate } });
      products.push(...page.items);
      const done = page.total !== null ? products.length >= page.total : page.items.length < PAGE;
      if (done || page.items.length === 0) break;
    }
  } catch {
    // API unreachable at build/revalidation time: publish the static pages only.
  }
  return products;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, brands] = await Promise.all([allProducts(), loadSiteBrands()]);
  return [
    { url: BRAND.siteUrl + '/', changeFrequency: 'daily', priority: 1 },
    { url: BRAND.siteUrl + '/perfumes', changeFrequency: 'daily', priority: 0.9 },
    { url: BRAND.siteUrl + '/marcas', changeFrequency: 'weekly', priority: 0.8 },
    ...brands.map((brand) => ({
      url: BRAND.siteUrl + '/marcas/' + brand.slug,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    })),
    ...products.map((product) => ({
      url: BRAND.siteUrl + '/produto/' + encodeURIComponent(product.id),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    })),
  ];
}
