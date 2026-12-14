import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { BANNERS, hasText } from './banners';

describe('BANNERS', () => {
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
