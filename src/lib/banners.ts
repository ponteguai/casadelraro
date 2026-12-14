import { whatsappLink } from './brand';

/**
 * Banners of the home hero, shown before the product slides. To change them, replace the pictures in `public/banners`
 * and edit this list (no other code needs to change). A banner can be:
 *  - a picture with text on top (give `title`, and usually `text` and `ctaLabel`): the page draws the text and the button;
 *  - a picture that already carries its text (leave `title` out): the whole banner is the link, and `alt` must say what the
 *    picture says.
 *
 * The pictures below are free-licence photos (Unsplash) used as placeholders; replace them with the store's own campaign art.
 */
export interface Banner {
  id: string;
  /** About 1920 px wide, used from 768 px up. With text on top, keep the `position` side free of the subject. */
  desktopSrc: string;
  /** About 900 x 1125 (4:5), used below 768 px; text sits at the bottom. */
  mobileSrc: string;
  /** Describes the picture; it is the link's name when the banner has no `title`. */
  alt: string;
  href: string;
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
