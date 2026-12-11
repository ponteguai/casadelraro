import { describe, expect, it } from 'vitest';
import { BRANDS, brandPageHref, brandSlug, findBrand, matchFacetBrand } from './brand';

describe('brand pages', () => {
  it('builds readable slugs without accents or apostrophes', () => {
    expect(brandSlug('Victoria’s Secret')).toBe('victorias-secret');
    expect(brandSlug('Lancôme')).toBe('lancome');
    expect(brandSlug('Maison Francis Kurkdjian')).toBe('maison-francis-kurkdjian');
  });

  it('gives every brand a unique slug that resolves back to it', () => {
    const slugs = BRANDS.map((brand) => brandSlug(brand.name));
    expect(new Set(slugs).size).toBe(BRANDS.length);
    for (const brand of BRANDS) expect(findBrand(brandSlug(brand.name))).toBe(brand);
    expect(findBrand('nao-existe')).toBeUndefined();
  });
});

describe('matchFacetBrand', () => {
  const facets = [{ name: 'Paco Rabanne' }, { name: 'Lancome' }, { name: 'DIOR' }, { name: 'Victoria\'s Secret' }];

  it('finds the spelling used in the catalog, ignoring accents, case and apostrophes', () => {
    expect(matchFacetBrand(facets, { name: 'Dior', query: 'Dior' })).toBe('DIOR');
    expect(matchFacetBrand(facets, { name: 'Lancôme', query: 'Lanc' })).toBe('Lancome');
    expect(matchFacetBrand(facets, { name: 'Victoria’s Secret', query: 'Victoria' })).toBe('Victoria\'s Secret');
  });

  it('falls back to the brand that contains the search term', () => {
    expect(matchFacetBrand(facets, { name: 'Rabanne', query: 'Rabanne' })).toBe('Paco Rabanne');
  });

  it('returns null when the catalog has no such brand', () => {
    expect(matchFacetBrand(facets, { name: 'Prada', query: 'Prada' })).toBeNull();
  });
});

describe('brandPageHref', () => {
  it('links catalog brands to the curated page, or to the filtered catalog', () => {
    expect(brandPageHref('DIOR')).toBe('/marcas/dior');
    expect(brandPageHref('Paco Rabanne')).toBe('/marcas/rabanne');
    expect(brandPageHref('Lancome')).toBe('/marcas/lancome');
    expect(brandPageHref('Armaf')).toBe('/perfumes?marca=Armaf');
  });
});
