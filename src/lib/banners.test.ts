import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { BANNERS, bannersFromApi, hasText, pickBanners } from './banners';
import type { ApiBanner } from './storefront';

const api = (changes: Partial<ApiBanner> = {}): ApiBanner => ({
  id: 'banner-aaaa',
  imageUrl: 'https://cdn.exemplo.com/a.jpg',
  mobileImageUrl: null,
  alt: 'Frascos',
  title: null,
  text: null,
  ctaLabel: null,
  link: null,
  tone: 'dark',
  position: 'right',
  ...changes,
});

describe('banners from the API', () => {
  it('maps pictures, text and an external link that opens in a new tab', () => {
    const [banner] = bannersFromApi([api({ mobileImageUrl: 'https://cdn.exemplo.com/m.jpg', title: 'Atacado', ctaLabel: 'WhatsApp', link: 'https://wa.me/1', tone: 'light', position: 'left' })]);
    expect(banner).toMatchObject({ desktopSrc: 'https://cdn.exemplo.com/a.jpg', mobileSrc: 'https://cdn.exemplo.com/m.jpg', title: 'Atacado', ctaLabel: 'WhatsApp', href: 'https://wa.me/1', external: true, tone: 'light', position: 'left' });
  });

  it('reuses the wide picture for phones, keeps a page of the site as an internal link, and drops a button without link', () => {
    const [page, noLink] = bannersFromApi([api({ link: '/perfumes', title: 'Oferta', ctaLabel: 'Ver' }), api({ id: 'banner-bbbb', title: 'Oferta', ctaLabel: 'Ver' })]);
    expect(page).toMatchObject({ mobileSrc: 'https://cdn.exemplo.com/a.jpg', href: '/perfumes', external: false, ctaLabel: 'Ver' });
    expect(noLink).toMatchObject({ href: undefined, ctaLabel: undefined });
  });

  it('drops banners with an unsafe picture or link, or without a description', () => {
    const kept = bannersFromApi([
      api({ imageUrl: 'http://cdn.exemplo.com/a.jpg' }),
      api({ id: 'banner-bbbb', alt: ' ' }),
      api({ id: 'banner-cccc', link: 'javascript:alert(1)', title: 'x', ctaLabel: 'y' }),
      api({ id: 'banner-dddd', link: '//evil.exemplo.com' }),
    ]);
    expect(kept.map((banner) => banner.id)).toEqual(['banner-cccc', 'banner-dddd']);
    expect(kept.every((banner) => banner.href === undefined && banner.ctaLabel === undefined)).toBe(true);
  });

  it('accepts plain http pictures only from the local API while developing', () => {
    const local = api({ imageUrl: 'http://localhost:3001/v1/dev-uploads/a.jpg' });
    expect(bannersFromApi([local])).toHaveLength(1);
    expect(bannersFromApi([api({ imageUrl: 'http://cdn.exemplo.com/a.jpg' })])).toHaveLength(0);
    vi.stubEnv('NODE_ENV', 'production');
    expect(bannersFromApi([local])).toHaveLength(0);
    vi.unstubAllEnvs();
  });

  it('uses the API list when the profile has the field (even empty) and the repository list only when it does not', () => {
    expect(pickBanners({ banners: [api()] }).map((banner) => banner.id)).toEqual(['banner-aaaa']);
    expect(pickBanners({ banners: [] })).toEqual([]);
    expect(pickBanners({})).toBe(BANNERS);
    expect(pickBanners(null)).toBe(BANNERS);
  });
});

describe('BANNERS (fallback)', () => {
  it('have unique ids and pictures that exist in public/', () => {
    expect(new Set(BANNERS.map((banner) => banner.id)).size).toBe(BANNERS.length);
    for (const banner of BANNERS) {
      for (const src of [banner.desktopSrc, banner.mobileSrc]) {
        expect(existsSync(join(process.cwd(), 'public', src)), `${banner.id}: ${src}`).toBe(true);
      }
    }
  });

  it('describe their picture, and give a text banner a button label', () => {
    for (const banner of BANNERS) {
      expect(banner.alt.trim(), banner.id).not.toBe('');
      if (hasText(banner)) expect(banner.ctaLabel, banner.id).toBeTruthy();
    }
  });
});
