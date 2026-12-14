import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { AnnouncementBar } from './announcement-bar';
import { HeroCarousel, type HeroSlide } from './hero-carousel';
import type { Banner } from '../lib/banners';
import { ProductImage } from './product-image';

const slides: HeroSlide[] = ['a', 'b', 'c'].map((id) => ({
  kind: 'product' as const,
  id,
  href: '/produto/' + id,
  name: 'Perfume ' + id,
  brand: 'Marca ' + id,
  price: 'R$ 199,00',
  imageUrl: `https://img.test/${id}.jpg`,
}));

describe('HeroCarousel', () => {
  const html = renderToStaticMarkup(<HeroCarousel slides={slides} />);

  it('is an accessible carousel with one labelled slide per product and controls', () => {
    expect(html).toContain('aria-roledescription="carousel"');
    expect(html.match(/aria-roledescription="slide"/g)).toHaveLength(3);
    expect(html).toContain('aria-label="2 de 3"');
    expect(html).toContain('aria-label="Destaque anterior"');
    expect(html).toContain('aria-label="Próximo destaque"');
    expect(html).toContain('aria-label="Pausar a troca automática"');
  });

  it('links every slide to its product, loads only the first photo eagerly and keeps hidden slides out of reach', () => {
    expect(html).toContain('href="/produto/b"');
    expect(html).toContain('Comprar agora');
    expect(html.match(/loading="eager"/g)).toHaveLength(1);
    expect(html.match(/aria-hidden="true"/g)!.length).toBeGreaterThanOrEqual(2);
  });

  it('renders nothing without slides and has no controls for a single one', () => {
    expect(renderToStaticMarkup(<HeroCarousel slides={[]} />)).toBe('');
    expect(renderToStaticMarkup(<HeroCarousel slides={slides.slice(0, 1)} />)).not.toContain('Próximo destaque');
  });

  describe('with banners', () => {
    const textBanner: Banner = {
      id: 'texto',
      desktopSrc: '/banners/d.jpg',
      mobileSrc: '/banners/m.jpg',
      alt: 'Foto',
      href: 'https://wa.me/1',
      external: true,
      title: 'Compre no atacado',
      ctaLabel: 'Falar',
    };
    const imageBanner: Banner = { id: 'imagem', desktopSrc: '/banners/d2.jpg', mobileSrc: '/banners/m2.jpg', alt: 'Promoção de inverno', href: '/perfumes' };
    const withBanners = renderToStaticMarkup(
      <HeroCarousel slides={[{ kind: 'banner', banner: textBanner }, { kind: 'banner', banner: imageBanner }, ...slides]} />,
    );

    it('draws the text and an external button over a decorative picture, with desktop and mobile sources', () => {
      expect(withBanners).toContain('Compre no atacado');
      expect(withBanners).toContain('href="https://wa.me/1"');
      expect(withBanners).toContain('rel="noopener noreferrer"');
      expect(withBanners).toContain('srcSet="/banners/d.jpg"');
      expect(withBanners).toContain('src="/banners/m.jpg"');
      expect(withBanners).toContain('alt=""');
    });

    it('turns an image-only banner into a link named by its alt text', () => {
      expect(withBanners).toMatch(/<a [^>]*href="\/perfumes"[^>]*>\s*<picture>[\s\S]*?alt="Promoção de inverno"/);
    });

    it('counts banners and products as slides and loads only the first picture eagerly', () => {
      expect(withBanners.match(/aria-roledescription="slide"/g)).toHaveLength(5);
      expect(withBanners.match(/loading="eager"/g)).toHaveLength(1);
    });

    it('makes the whole banner the link when it has text and a link but no button, and a plain picture without a link', () => {
      const whole = renderToStaticMarkup(<HeroCarousel slides={[{ kind: 'banner', banner: { ...textBanner, ctaLabel: undefined, href: '/perfumes', external: false } }]} />);
      expect(whole).toMatch(/<a [^>]*href="\/perfumes"[^>]*>[\s\S]*Compre no atacado/);
      expect(whole.match(/<a /g)).toHaveLength(1);
      const plain = renderToStaticMarkup(<HeroCarousel slides={[{ kind: 'banner', banner: { ...imageBanner, href: undefined } }]} />);
      expect(plain).not.toContain('<a ');
      expect(plain).toContain('alt="Promoção de inverno"');
    });
  });
});

describe('AnnouncementBar', () => {
  it('shows the first message with a pause button when there are several', () => {
    const html = renderToStaticMarkup(<AnnouncementBar items={[{ text: 'Primeiro aviso' }, { text: 'Segundo aviso', href: 'https://wa.me/1' }]} />);
    expect(html).toContain('aria-label="Avisos da loja"');
    expect(html).toContain('Primeiro aviso');
    expect(html).not.toContain('Segundo aviso');
    expect(html).toContain('Pausar a troca de avisos');
  });

  it('has no pause button for a single message and renders nothing without messages', () => {
    expect(renderToStaticMarkup(<AnnouncementBar items={[{ text: 'Só um' }]} />)).not.toContain('Pausar');
    expect(renderToStaticMarkup(<AnnouncementBar items={[]} />)).toBe('');
  });
});

describe('ProductImage', () => {
  it('adds the second photo for the hover swap only when there is one', () => {
    expect(renderToStaticMarkup(<ProductImage src="https://img.test/a.jpg" hoverSrc="https://img.test/b.jpg" alt="Perfume" />)).toContain('https://img.test/b.jpg');
    expect(renderToStaticMarkup(<ProductImage src="https://img.test/a.jpg" alt="Perfume" />)).not.toContain('group-hover:opacity-100');
  });
});
