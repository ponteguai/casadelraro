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
