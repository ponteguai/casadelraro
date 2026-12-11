import { BRANDS, brandSlug, findBrand, matchFacetBrand, normalizeBrandName } from './brand';
import { getFacets, type FacetCount } from './storefront';

/** Style for brands that are in the catalog but not in the curated list. */
const DEFAULT_BRAND_STYLE = 'font-display text-2xl font-medium uppercase tracking-[0.2em]';

/** A brand as the site shows it: curated look when known, the catalog's spelling for the API filter. */
export interface SiteBrand {
  slug: string;
  /** Display name (the curated one when the brand is in BRANDS). */
  name: string;
  /** The brand exactly as stored in the catalog, for the API's brand filter; null when the API has no brands yet. */
  apiName: string | null;
  /** Name search used when the API cannot filter by brand. */
  query: string;
  className: string;
  /** Published products of the brand; null when unknown. */
  productCount: number | null;
  curated: boolean;
}

const curatedOnly = (): SiteBrand[] =>
  BRANDS.map((brand) => ({
    slug: brandSlug(brand.name),
    name: brand.name,
    apiName: null,
    query: brand.query,
    className: brand.className,
    productCount: null,
    curated: true,
  }));

/**
 * Curated brands that have products (in the curated order), then the other catalog brands (most products first).
 * Without facets (older API, API unreachable) the curated list is shown as is.
 */
export function mergeBrands(facetBrands: readonly FacetCount[] | null): SiteBrand[] {
  if (facetBrands === null) return curatedOnly();
  const used = new Set<string>();
  const merged: SiteBrand[] = [];
  for (const brand of BRANDS) {
    const match = matchFacetBrand(
      facetBrands.filter((facet) => !used.has(facet.name)),
      brand,
    );
    if (!match) continue;
    used.add(match);
    merged.push({
      slug: brandSlug(brand.name),
      name: brand.name,
      apiName: match,
      query: brand.query,
      className: brand.className,
      productCount: facetBrands.find((facet) => facet.name === match)?.productCount ?? null,
      curated: true,
    });
  }
  const slugs = new Set(merged.map((brand) => brand.slug));
  for (const facet of facetBrands) {
    const slug = brandSlug(facet.name);
    if (used.has(facet.name) || !slug || slugs.has(slug)) continue;
    slugs.add(slug);
    merged.push({
      slug,
      name: facet.name,
      apiName: facet.name,
      query: facet.name,
      className: DEFAULT_BRAND_STYLE,
      productCount: facet.productCount,
      curated: false,
    });
  }
  return merged;
}

export const BRANDS_REVALIDATE_SECONDS = 300;

/** Server side: the brands to show, from the API's facets (cached), or the curated list when they are unavailable. */
export async function loadSiteBrands(): Promise<SiteBrand[]> {
  try {
    const facets = await getFacets({ next: { revalidate: BRANDS_REVALIDATE_SECONDS } });
    return mergeBrands(facets?.brands ?? null);
  } catch {
    return mergeBrands(null);
  }
}

/** The brand behind a /marcas/<slug> page: from the merged list, or a curated brand when the catalog lacks it. */
export function resolveBrandPage(brands: readonly SiteBrand[], slug: string): SiteBrand | null {
  const found = brands.find((brand) => brand.slug === slug);
  if (found) return found;
  const curated = findBrand(slug);
  return curated ? curatedOnly().find((brand) => brand.slug === slug) ?? null : null;
}

/** For links from a product: the page of its catalog brand. */
export function brandPageSlug(catalogBrand: string): string {
  const normalized = normalizeBrandName(catalogBrand);
  const curated =
    BRANDS.find((brand) => normalizeBrandName(brand.name) === normalized) ??
    BRANDS.find((brand) => normalized.includes(normalizeBrandName(brand.query)));
  return brandSlug(curated ? curated.name : catalogBrand);
}
