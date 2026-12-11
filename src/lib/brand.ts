// Brand facts taken from the store's Instagram profile (@casadelraro). Keep them in one place so the owner can edit.
export const BRAND = {
  name: 'Casa del Raro',
  tagline: 'Perfumes importados',
  description: 'Perfumes importados no atacado e no varejo. Há mais de 30 anos de tradição no Paraguai, com envio para todo o Brasil.',
  yearsOfTradition: 30,
  address: 'Galeria Jebai Center • Piso 1',
  country: 'Paraguai',
  instagram: 'casadelraro',
  instagramUrl: 'https://www.instagram.com/casadelraro/',
  whatsappNumber: '595992648109',
  whatsappDisplay: '+595 992 648 109',
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://casadelraro.com.br').replace(/\/+$/, ''),
} as const;

export function whatsappLink(message?: string): string {
  const base = 'https://wa.me/' + BRAND.whatsappNumber;
  return message ? base + '?text=' + encodeURIComponent(message) : base;
}

/**
 * Houses the store carries. `query` is the catalog search term (the API searches product names), chosen to match the
 * usual spellings (accents, apostrophes, "Paco Rabanne"). Names are set as plain type: no third-party logos.
 */
export const BRANDS = [
  { name: 'Chanel', query: 'Chanel', className: 'font-sans text-xl font-semibold uppercase tracking-[0.4em]' },
  { name: 'Dior', query: 'Dior', className: 'font-display text-4xl font-medium tracking-wide' },
  { name: 'Xerjoff', query: 'Xerjoff', className: 'font-sans text-lg font-light uppercase tracking-[0.45em]' },
  { name: 'Creed', query: 'Creed', className: 'font-display text-2xl font-semibold uppercase tracking-[0.35em]' },
  { name: 'Nishane', query: 'Nishane', className: 'font-display text-xl font-medium uppercase tracking-[0.3em]' },
  { name: 'Louis Vuitton', query: 'Vuitton', className: 'font-sans text-base font-medium uppercase tracking-[0.3em]' },
  { name: 'Sospiro', query: 'Sospiro', className: 'font-display text-3xl italic' },
  { name: 'Maison Francis Kurkdjian', query: 'Kurkdjian', className: 'font-display text-base font-medium uppercase leading-snug tracking-[0.2em]' },
  { name: 'Yves Saint Laurent', query: 'Saint Laurent', className: 'font-display text-lg font-medium uppercase tracking-[0.2em]' },
  { name: 'Giorgio Armani', query: 'Armani', className: 'font-display text-lg font-medium uppercase tracking-[0.25em]' },
  { name: 'Carolina Herrera', query: 'Herrera', className: 'font-display text-2xl font-medium' },
  { name: 'Rabanne', query: 'Rabanne', className: 'font-sans text-2xl font-semibold lowercase tracking-tight' },
  { name: 'Jean Paul Gaultier', query: 'Gaultier', className: 'font-sans text-base font-semibold uppercase tracking-[0.2em]' },
  { name: 'Prada', query: 'Prada', className: 'font-sans text-2xl font-bold uppercase tracking-[0.3em]' },
  { name: 'Valentino', query: 'Valentino', className: 'font-display text-2xl font-medium uppercase tracking-[0.35em]' },
  { name: 'Versace', query: 'Versace', className: 'font-display text-2xl font-medium uppercase tracking-[0.3em]' },
  { name: 'Lancôme', query: 'Lanc', className: 'font-display text-3xl font-medium' },
  { name: 'Mugler', query: 'Mugler', className: 'font-sans text-xl font-light uppercase tracking-[0.5em]' },
  { name: 'Victoria’s Secret', query: 'Victoria', className: 'font-display text-2xl italic' },
  { name: 'Lattafa', query: 'Lattafa', className: 'font-sans text-xl font-medium uppercase tracking-[0.35em]' },
  { name: 'Al Wataniah', query: 'Wataniah', className: 'font-display text-xl font-medium uppercase tracking-[0.25em]' },
] as const;

export type Brand = (typeof BRANDS)[number];

/** URL slug of a brand page: "Victoria’s Secret" → "victorias-secret", "Lancôme" → "lancome". */
export function brandSlug(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function brandHref(brand: Brand): string {
  return '/marcas/' + brandSlug(brand.name);
}

export function findBrand(slug: string): Brand | undefined {
  return BRANDS.find((brand) => brandSlug(brand.name) === slug);
}

/** Lowercase, no accents or apostrophes, single spaces: "Lancôme" and "lancome" compare equal. */
export function normalizeBrandName(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * The brand as the store owner typed it in the dashboard, for the API's exact (case-insensitive) brand filter:
 * the same name ignoring accents, or the brand that contains the search term (e.g. "Paco Rabanne" for "Rabanne").
 */
export function matchFacetBrand(facetBrands: readonly { name: string }[], brand: { name: string; query: string }): string | null {
  const name = normalizeBrandName(brand.name);
  const query = normalizeBrandName(brand.query);
  const exact = facetBrands.find((facet) => normalizeBrandName(facet.name) === name);
  if (exact) return exact.name;
  return facetBrands.find((facet) => normalizeBrandName(facet.name).includes(query))?.name ?? null;
}

/** The curated brand that a catalog brand belongs to (same name, or containing its search term). */
export function curatedBrandFor(catalogBrand: string): Brand | undefined {
  const normalized = normalizeBrandName(catalogBrand);
  return (
    BRANDS.find((brand) => normalizeBrandName(brand.name) === normalized) ??
    BRANDS.find((brand) => normalized.includes(normalizeBrandName(brand.query)))
  );
}

/** Its page on this site: the curated brand page, or the catalog filtered by that brand. */
export function brandPageHref(catalogBrand: string): string {
  const curated = curatedBrandFor(catalogBrand);
  return curated ? brandHref(curated) : '/perfumes?marca=' + encodeURIComponent(catalogBrand);
}
