import { whatsappLink } from './brand';
import type { ApiBanner, StoreProfile } from './storefront';

/**
 * Banners of the home hero, shown before the product slides. They are edited in the Ponteguai dashboard (store ›
 * Aparência › Banners da página inicial) and arrive with the store profile. The list below is only the fallback, used
 * while the API does not send banners yet (versions before 0.6.0) or cannot be reached. A banner can be:
 *  - a picture with text on top (it has a `title`, and usually `text` and `ctaLabel`): the page draws the text and the button;
 *  - a picture that already carries its text (no `title`): the whole banner is the link, and `alt` must say what the
 *    picture says.
 *
 * The fallback pictures are free-licence photos (Unsplash) in `public/banners`, used as placeholders.
 */
export interface Banner {
  id: string;
  /** About 1920 px wide, used from 768 px up. With text on top, keep the `position` side free of the subject. */
  desktopSrc: string;
  /** About 900 x 1125 (4:5), used below 768 px; text sits at the bottom. */
  mobileSrc: string;
  /** Describes the picture; it is the link's name when the banner has no `title`. */
  alt: string;
  /** An https address or a page of this site; without it the banner is not clickable. */
  href?: string;
  /** Opens in a new tab (WhatsApp, Instagram...). */
  external?: boolean;
  /** CSS object-position: which part of the picture stays visible when the banner crops it. Default centre. */
  focus?: string;
  /** `dark`: light text over a dark picture (default); `light`: dark text over a light one. */
  tone?: 'dark' | 'light';
  /** Side of the banner the text sits on, from 768 px up. Default right. */
  position?: 'left' | 'right';
  eyebrow?: string;
  title?: string;
  text?: string;
  ctaLabel?: string;
}

export const BANNERS: readonly Banner[] = [
  {
    id: 'elegancia',
    desktopSrc: '/banners/elegancia-desktop.jpg',
    mobileSrc: '/banners/elegancia-mobile.jpg',
    alt: 'Frasco de perfume rosado com laço prateado sobre um fundo claro',
    href: '/perfumes',
    focus: '40% 40%',
    tone: 'light',
    position: 'right',
    eyebrow: 'Varejo',
    title: 'Elegância em cada gota',
    text: 'Perfumes importados originais, com envio para todo o Brasil.',
    ctaLabel: 'Ver perfumes',
  },
  {
    id: 'atacado',
    desktopSrc: '/banners/tradicao-desktop.jpg',
    mobileSrc: '/banners/tradicao-mobile.jpg',
    alt: 'Mãos segurando um frasco de perfume dourado enquanto ele é borrifado',
    href: whatsappLink('Olá! Vim pelo site da Casa del Raro e quero saber sobre compras no atacado.'),
    external: true,
    focus: '40% 45%',
    tone: 'dark',
    position: 'right',
    eyebrow: 'Atacado',
    title: 'Compre no atacado',
    text: 'Fale direto com a Casa pelo WhatsApp e receba atendimento para o seu pedido.',
    ctaLabel: 'Falar no WhatsApp',
  },
  {
    id: 'colecao',
    desktopSrc: '/banners/colecao-desktop.jpg',
    mobileSrc: '/banners/colecao-mobile.jpg',
    alt: 'Coleção de frascos de perfume importados sobre uma bancada. Ver todos os perfumes',
    href: '/perfumes',
    focus: '50% 50%',
  },
];

/** A banner that draws its own text and button (as opposed to a picture that already carries its text). */
export function hasText(banner: Banner): boolean {
  return Boolean(banner.title);
}

const INTERNAL_PATH_RE = /^\/(?!\/)[A-Za-z0-9\-._~!$&'()*+,;=:@%/?#[\]]*$/;

const LOOPBACK = new Set(['localhost', '127.0.0.1', '[::1]']);

function httpsUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.username || url.password) return null;
    if (url.protocol === 'https:') return url.href;
    // The local API serves uploaded pictures over plain http: only while developing
    return process.env.NODE_ENV !== 'production' && url.protocol === 'http:' && LOOPBACK.has(url.hostname) ? url.href : null;
  } catch {
    return null;
  }
}

/** The banners of the API profile as the hero shows them. Unusable ones (no https picture, no description) are dropped. */
export function bannersFromApi(items: readonly ApiBanner[]): Banner[] {
  const banners: Banner[] = [];
  for (const item of items) {
    const desktopSrc = httpsUrl(item?.imageUrl);
    const alt = typeof item?.alt === 'string' ? item.alt.trim() : '';
    if (!desktopSrc || !alt) continue;
    const link = typeof item.link === 'string' ? item.link : '';
    const internal = link.startsWith('/') && INTERNAL_PATH_RE.test(link);
    const external = httpsUrl(link);
    banners.push({
      id: item.id,
      desktopSrc,
      mobileSrc: httpsUrl(item.mobileImageUrl) ?? desktopSrc,
      alt,
      href: internal ? link : (external ?? undefined),
      external: internal ? false : external !== null,
      tone: item.tone === 'light' ? 'light' : 'dark',
      position: item.position === 'left' ? 'left' : 'right',
      title: item.title?.trim() || undefined,
      text: item.text?.trim() || undefined,
      // A button needs somewhere to go
      ctaLabel: internal || external ? item.ctaLabel?.trim() || undefined : undefined,
    });
  }
  return banners.slice(0, 6);
}

/** What the home shows: the profile's banners when the API sends the field (even none), the fallback list otherwise. */
export function pickBanners(profile: Pick<StoreProfile, 'banners'> | null): readonly Banner[] {
  return profile && Array.isArray(profile.banners) ? bannersFromApi(profile.banners) : BANNERS;
}
