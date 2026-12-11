import { describe, expect, it } from 'vitest';
import { BRANDS } from './brand';
import { brandPageSlug, mergeBrands, resolveBrandPage } from './site-brands';

const facets = [
  { name: 'Lattafa', productCount: 12 },
  { name: 'Paco Rabanne', productCount: 5 },
  { name: 'DIOR', productCount: 4 },
  { name: 'Armaf', productCount: 3 },
  { name: 'Lancome', productCount: 2 },
];

describe('mergeBrands', () => {
  it('keeps curated brands that have products, in curated order and style, with the catalog spelling', () => {
    const merged = mergeBrands(facets);
    const curated = merged.filter((brand) => brand.curated);
    expect(curated.map((brand) => [brand.name, brand.apiName, brand.productCount])).toEqual([
      ['Dior', 'DIOR', 4],
      ['Rabanne', 'Paco Rabanne', 5],
      ['Lancôme', 'Lancome', 2],
      ['Lattafa', 'Lattafa', 12],
    ]);
    expect(curated[0]!.className).toBe(BRANDS.find((brand) => brand.name === 'Dior')!.className);
  });

  it('adds catalog brands outside the curated list after them, with their own page', () => {
    const others = mergeBrands(facets).filter((brand) => !brand.curated);
    expect(others.map((brand) => [brand.slug, brand.name, brand.apiName])).toEqual([['armaf', 'Armaf', 'Armaf']]);
  });

  it('shows the whole curated list when the API has no facets', () => {
    const merged = mergeBrands(null);
    expect(merged).toHaveLength(BRANDS.length);
    expect(merged.every((brand) => brand.apiName === null && brand.curated)).toBe(true);
  });

  it('never repeats a slug', () => {
    const merged = mergeBrands([...facets, { name: 'dior', productCount: 1 }, { name: 'Armaf ', productCount: 1 }]);
    const slugs = merged.map((brand) => brand.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });
});

describe('brand pages', () => {
  it('resolves merged brands, curated brands without products, and nothing else', () => {
    const merged = mergeBrands(facets);
    expect(resolveBrandPage(merged, 'armaf')?.apiName).toBe('Armaf');
    expect(resolveBrandPage(merged, 'rabanne')?.apiName).toBe('Paco Rabanne');
    expect(resolveBrandPage(merged, 'prada')).toMatchObject({ name: 'Prada', apiName: null });
    expect(resolveBrandPage(merged, 'nao-existe')).toBeNull();
  });

  it('links a product brand to the curated page or to its own slug', () => {
    expect(brandPageSlug('Paco Rabanne')).toBe('rabanne');
    expect(brandPageSlug('DIOR')).toBe('dior');
    expect(brandPageSlug('Armaf')).toBe('armaf');
  });
});
