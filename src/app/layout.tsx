import type { Metadata, Viewport } from 'next';
import { Cormorant_Garamond, Montserrat } from 'next/font/google';
import { AnnouncementBar, type Announcement } from '@/components/announcement-bar';
import { Footer } from '@/components/footer';
import { Header } from '@/components/header';
import { StoreProvider, TestModeBanner } from '@/components/store-provider';
import { BRAND, whatsappLink } from '@/lib/brand';
import './globals.css';

const ANNOUNCEMENTS: Announcement[] = [
  { text: 'Enviamos para todo o Brasil' },
  { text: `+${BRAND.yearsOfTradition} anos de tradição em perfumes importados` },
  { text: 'Atacado? Fale com a Casa no WhatsApp', href: whatsappLink('Olá! Vim pelo site da Casa del Raro e quero saber sobre compras no atacado.') },
];

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-cormorant',
  display: 'swap',
});

const montserrat = Montserrat({
  subsets: ['latin'],
  variable: '--font-montserrat',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(BRAND.siteUrl),
  title: {
    default: `${BRAND.name} | Perfumes importados`,
    template: `%s | ${BRAND.name}`,
  },
  description: BRAND.description,
  applicationName: BRAND.name,
  icons: { icon: '/brand/logo-instagram.jpg', apple: '/brand/logo-instagram.jpg' },
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    siteName: BRAND.name,
    title: `${BRAND.name} | Perfumes importados`,
    description: BRAND.description,
    images: [{ url: '/brand/logo-instagram.jpg', width: 150, height: 150, alt: BRAND.name }],
  },
};

export const viewport: Viewport = {
  themeColor: '#faf7f1',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" data-scroll-behavior="smooth" className={`${cormorant.variable} ${montserrat.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <a
          href="#conteudo"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-ivory"
        >
          Pular para o conteúdo
        </a>
        <StoreProvider>
          <TestModeBanner />
          <AnnouncementBar items={ANNOUNCEMENTS} />
          <Header />
          <main id="conteudo" className="flex-1">
            {children}
          </main>
          <Footer />
        </StoreProvider>
      </body>
    </html>
  );
}
