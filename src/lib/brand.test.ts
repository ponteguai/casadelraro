import { describe, expect, it } from 'vitest';
import { BRANDS, brandSlug, findBrand } from './brand';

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
