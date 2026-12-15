import { pickBanners, type Banner } from './banners';
import { getStore, listProductsPage, type Product } from './storefront';

export const HOME_REVALIDATE_SECONDS = 300;
export const HERO_SLIDES = 5;
/** Most slides the hero shows (banners + products), so the carousel stays quick to go through. */
export const HERO_MAX_SLIDES = 6;
const HERO_MIN_PRODUCTS = 2;
const HOME_PRODUCTS = 14;

/** Product slides that fit next to the banners: the banners come first, but a few products always stay. */
export function productSlideCount(bannerCount: number): number {
  return Math.min(HERO_SLIDES, Math.max(HERO_MIN_PRODUCTS, HERO_MAX_SLIDES - Math.max(0, bannerCount)));
}

export interface HomeProducts {
  /** Products shown as hero slides: they need a photo. */
  hero: Product[];
  /** The rest, for the "Em destaque" row. */
  featured: Product[];
}

/**
 * The API lists a store's products in the order the owner chose in the dashboard, so the first ones are the owner's
 * highlights: the first with a photo become the hero slides and the others fill the featured row (no product twice).
 */
export function splitHomeProducts(products: readonly Product[], heroSlides = HERO_SLIDES): HomeProducts {
  const hero = products.filter((product) => product.imageUrls.length > 0).slice(0, heroSlides);
  const inHero = new Set(hero.map((product) => product.id));
  return { hero, featured: products.filter((product) => !inHero.has(product.id)) };
}

/** Server side; without the profile (API unreachable) the home falls back to the banners kept in the repository. */
export async function loadBanners(): Promise<readonly Banner[]> {
  try {
    return pickBanners(await getStore({ next: { revalidate: HOME_REVALIDATE_SECONDS } }));
  } catch {
    return pickBanners(null);
  }
}

/** Server side; an unreachable API leaves the home with its text hero and brands instead of failing the page. */
export async function loadHomeProducts(heroSlides = HERO_SLIDES): Promise<HomeProducts> {
  try {
    const page = await listProductsPage({ limit: HOME_PRODUCTS }, { next: { revalidate: HOME_REVALIDATE_SECONDS } });
    return splitHomeProducts(page.items, heroSlides);
  } catch {
    return { hero: [], featured: [] };
  }
}
