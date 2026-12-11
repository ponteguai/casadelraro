import { describe, expect, it } from 'vitest';
import { BRANDS } from './brand';
import { brandPageSlug, mergeBrands, resolveBrandPage, showcaseBrands } from './site-brands';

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

  it('gives catalog-only brands a stable style from the curated palette', () => {
    const many = ['Armaf', 'Afnan', 'Rasasi', 'Ajmal', 'Zimaya', 'Orientica'].map((name) => ({ name, productCount: 1 }));
    const styles = mergeBrands(many).map((brand) => brand.className);
    expect(new Set(styles).size).toBeGreaterThan(1);
    expect(mergeBrands([{ name: 'ARMAF', productCount: 9 }])[0]!.className).toBe(styles[0]);
  });
});

describe('showcaseBrands', () => {
  it('keeps every curated brand in order, using the catalog data when it has products, then the other brands', () => {
    const shown = showcaseBrands(mergeBrands(facets));
    expect(shown.slice(0, BRANDS.length).map((brand) => brand.name)).toEqual(BRANDS.map((brand) => brand.name));
    expect(shown.find((brand) => brand.slug === 'dior')).toMatchObject({ apiName: 'DIOR', productCount: 4 });
    expect(shown.find((brand) => brand.slug === 'prada')).toMatchObject({ apiName: null, className: BRANDS.find((b) => b.name === 'Prada')!.className });
    expect(shown.slice(BRANDS.length).map((brand) => brand.slug)).toEqual(['armaf']);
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
