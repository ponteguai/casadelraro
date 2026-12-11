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
 * Houses featured on the store's Instagram posts. `query` is the catalog search term (the API searches product names).
 * Names are set as plain type: no third-party logos.
 */
export const BRANDS = [
  { name: 'Dior', query: 'Dior', className: 'font-display text-4xl font-medium tracking-wide' },
  { name: 'Creed', query: 'Creed', className: 'font-display text-2xl font-semibold uppercase tracking-[0.35em]' },
  { name: 'Xerjoff', query: 'Xerjoff', className: 'font-sans text-lg font-light uppercase tracking-[0.45em]' },
  { name: 'Paco Rabanne', query: 'Paco Rabanne', className: 'font-sans text-xl font-semibold lowercase tracking-tight' },
  { name: 'Versace', query: 'Versace', className: 'font-display text-2xl font-medium uppercase tracking-[0.3em]' },
  { name: 'Giorgio Armani', query: 'Armani', className: 'font-display text-lg font-medium uppercase tracking-[0.25em]' },
] as const;

export const BRAND_PARAM = 'marca';
