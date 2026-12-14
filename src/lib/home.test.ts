import { describe, expect, it } from 'vitest';
import { splitHomeProducts } from './home';
import type { Product } from './storefront';

const product = (id: string, images: string[] = ['https://img.test/' + id + '.jpg']): Product => ({
  id,
  sku: id,
  name: 'Perfume ' + id,
  description: null,
  imageUrls: images,
  priceCents: 19900,
  currency: 'BRL',
});

describe('splitHomeProducts', () => {
  it('turns the first products with a photo into hero slides and keeps the others for the featured row', () => {
    const products = [product('a'), product('b', []), product('c'), product('d'), product('e'), product('f'), product('g'), product('h')];
    const { hero, featured } = splitHomeProducts(products, 3);
    expect(hero.map((item) => item.id)).toEqual(['a', 'c', 'd']);
    expect(featured.map((item) => item.id)).toEqual(['b', 'e', 'f', 'g', 'h']);
  });

  it('never shows a product twice and copes with an empty catalog', () => {
    const { hero, featured } = splitHomeProducts([product('a'), product('b')]);
    expect([...hero, ...featured].map((item) => item.id).sort()).toEqual(['a', 'b']);
    expect(splitHomeProducts([])).toEqual({ hero: [], featured: [] });
  });
});
