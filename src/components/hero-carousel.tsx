'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { hasText, type Banner } from '../lib/banners';

export interface ProductSlide {
  kind: 'product';
  id: string;
  href: string;
  name: string;
  brand: string | null;
  /** Already formatted, e.g. "R$ 199,00". */
  price: string;
  imageUrl: string;
}

export interface BannerSlide {
  kind: 'banner';
  banner: Banner;
}

export type HeroSlide = ProductSlide | BannerSlide;

const AUTOPLAY_MS = 6500;

const slideKey = (slide: HeroSlide) => (slide.kind === 'banner' ? 'banner-' + slide.banner.id : 'product-' + slide.id);

function ProductSlideView({ slide, active, first }: { slide: ProductSlide; active: boolean; first: boolean }) {
  return (
    <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-12 sm:px-6 md:grid-cols-2 md:gap-12 md:py-16">
      <div className="order-2 text-center md:order-1 md:text-left">
        {slide.brand && <p className="text-[11px] font-semibold uppercase tracking-[0.45em] text-gold-light">{slide.brand}</p>}
        <h2 className="mt-4 font-display text-4xl font-medium leading-[1.05] sm:text-5xl lg:text-6xl">{slide.name}</h2>
        <p className="mt-5 font-display text-3xl text-gold-gradient sm:text-4xl">{slide.price}</p>
        <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center md:justify-start">
          <Link
            href={slide.href}
            prefetch={false}
            tabIndex={active ? undefined : -1}
            className="bg-gold-gradient inline-flex h-13 items-center rounded-full px-9 text-xs font-semibold uppercase tracking-[0.25em] text-white shadow-[0_12px_30px_-12px_rgba(0,0,0,0.8)] transition hover:brightness-110"
          >
            Comprar agora
          </Link>
          <Link
            href="/perfumes"
            tabIndex={active ? undefined : -1}
            className="inline-flex h-13 items-center rounded-full border border-ivory/40 px-7 text-xs font-semibold uppercase tracking-[0.2em] text-ivory transition hover:border-gold-light hover:text-gold-light"
          >
            Ver todos os perfumes
          </Link>
        </div>
      </div>

      <Link href={slide.href} prefetch={false} tabIndex={-1} aria-hidden="true" className="order-1 mx-auto block w-56 sm:w-72 md:order-2 md:w-full md:max-w-sm">
        <span className="bg-marble relative block aspect-[4/5] overflow-hidden rounded-[2rem] shadow-[0_40px_60px_-30px_rgba(0,0,0,0.9)] ring-1 ring-gold/50">
          <img
            src={slide.imageUrl}
            alt=""
            loading={first ? 'eager' : 'lazy'}
            decoding="async"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-contain p-4"
          />
        </span>
      </Link>
    </div>
  );
}

function BannerPicture({ banner, first, decorative }: { banner: Banner; first: boolean; decorative: boolean }) {
  return (
    <picture>
      <source media="(min-width: 768px)" srcSet={banner.desktopSrc} />
      <img
        src={banner.mobileSrc}
        alt={decorative ? '' : banner.alt}
        loading={first ? 'eager' : 'lazy'}
        fetchPriority={first ? 'high' : undefined}
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover"
        style={{ objectPosition: banner.focus ?? '50% 50%' }}
      />
    </picture>
  );
}

function BannerSlideView({ banner, active, first }: { banner: Banner; active: boolean; first: boolean }) {
  const external = banner.external ? { target: '_blank', rel: 'noopener noreferrer' } : {};
  const frame = 'relative block min-h-[32rem] w-full overflow-hidden md:min-h-[30rem] lg:min-h-[34rem]';
  const text = hasText(banner);
  // A picture that carries its own text, or a link without a button, makes the whole banner the link
  const wholeIsLink = banner.href !== undefined && (!text || !banner.ctaLabel);

  const light = banner.tone === 'light';
  const left = banner.position === 'left';
  const content = (
    <>
      <BannerPicture banner={banner} first={first} decorative={text} />
      {text && (
        <>
          <div
            aria-hidden="true"
            className={
              'absolute inset-0 bg-gradient-to-t ' +
              (light ? 'from-ivory/95 via-ivory/60 to-transparent ' : 'from-ink/90 via-ink/50 to-transparent ') +
              (left ? 'md:bg-gradient-to-r ' : 'md:bg-gradient-to-l ') +
              (light ? 'md:from-ivory/90 md:via-ivory/45 md:to-transparent' : 'md:from-ink/85 md:via-ink/40 md:to-transparent')
            }
          />
          <div className="relative mx-auto flex min-h-[inherit] max-w-6xl items-end px-4 pb-14 pt-10 sm:px-6 md:items-center md:pb-10">
            <div className={'w-full text-center md:w-5/12 md:max-w-sm ' + (left ? 'md:mr-auto md:text-left' : 'md:ml-auto md:text-left') + (light ? ' text-ink' : ' text-ivory')}>
              {banner.eyebrow && (
                <p className={'text-[11px] font-semibold uppercase tracking-[0.45em] ' + (light ? 'text-gold-dark' : 'text-gold-light')}>{banner.eyebrow}</p>
              )}
              <h2 className="mt-3 font-display text-4xl font-medium leading-[1.05] sm:text-5xl md:text-4xl lg:text-5xl">{banner.title}</h2>
              {banner.text && <p className={'mt-4 text-sm leading-relaxed sm:text-base ' + (light ? 'text-ink-soft' : 'text-sand')}>{banner.text}</p>}
              {banner.ctaLabel && banner.href && !wholeIsLink && (
                <Link
                  href={banner.href}
                  prefetch={false}
                  tabIndex={active ? undefined : -1}
                  className={
                    'mt-7 inline-flex h-13 items-center rounded-full px-9 text-xs font-semibold uppercase tracking-[0.25em] transition hover:brightness-110 ' +
                    (light ? 'bg-ink text-ivory hover:bg-gold-dark' : 'bg-gold-gradient text-white shadow-[0_12px_30px_-12px_rgba(0,0,0,0.8)]')
                  }
                  {...external}
                >
                  {banner.ctaLabel}
                </Link>
              )}
            </div>
          </div>
        </>
      )}
    </>
  );

  return wholeIsLink && banner.href ? (
    <Link href={banner.href} prefetch={false} tabIndex={active ? undefined : -1} className={frame} {...external}>
      {content}
    </Link>
  ) : (
    <div className={frame}>{content}</div>
  );
}

/**
 * Full-width showcase: the store's banners first, then its highlighted products. Native scroll-snap does the sliding (so
 * swipe and keyboard scrolling just work); the buttons, dots and autoplay only move the same scroller. Autoplay stops on
 * hover, focus, a hidden tab, the pause button and for people who prefer reduced motion.
 */
export function HeroCarousel({ slides }: { slides: HeroSlide[] }) {
  const track = useRef<HTMLDivElement>(null);
  const current = useRef(0);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [engaged, setEngaged] = useState(false);
  const [reduced, setReduced] = useState(false);
  const count = slides.length;
  const running = count > 1 && !paused && !engaged && !reduced;

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  const goTo = useCallback(
    (to: number) => {
      const element = track.current;
      if (!element || count === 0) return;
      const target = (to + count) % count;
      element.scrollTo({ left: target * element.clientWidth, behavior: reduced ? 'auto' : 'smooth' });
    },
    [count, reduced],
  );

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      if (!document.hidden) goTo(current.current + 1);
    }, AUTOPLAY_MS);
    return () => clearInterval(timer);
  }, [running, goTo]);

  const onScroll = () => {
    const element = track.current;
    if (!element || element.clientWidth === 0) return;
    const next = Math.round(element.scrollLeft / element.clientWidth);
    current.current = next;
    setIndex(next);
  };

  if (count === 0) return null;

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Destaques da loja"
      className="relative overflow-hidden bg-ink text-ivory"
      onMouseEnter={() => setEngaged(true)}
      onMouseLeave={() => setEngaged(false)}
      onFocus={() => setEngaged(true)}
      onBlur={() => setEngaged(false)}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_75%_40%,rgb(176_138_62/0.28),transparent_60%)]" aria-hidden="true" />

      <div ref={track} onScroll={onScroll} className="no-scrollbar relative flex snap-x snap-mandatory overflow-x-auto scroll-smooth">
        {slides.map((slide, position) => (
          <div
            key={slideKey(slide)}
            role="group"
            aria-roledescription="slide"
            aria-label={`${position + 1} de ${count}`}
            aria-hidden={position === index ? undefined : true}
            className="min-w-full snap-center"
          >
            {slide.kind === 'banner' ? (
              <BannerSlideView banner={slide.banner} active={position === index} first={position === 0} />
            ) : (
              <ProductSlideView slide={slide} active={position === index} first={position === 0} />
            )}
          </div>
        ))}
      </div>

      {count > 1 && (
        <div className="relative mx-auto flex max-w-6xl items-center justify-center gap-4 px-4 pb-6">
          <button
            type="button"
            onClick={() => goTo(index - 1)}
            aria-label="Destaque anterior"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-ivory/30 transition hover:border-gold-light hover:text-gold-light"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <div className="flex items-center gap-2">
            {slides.map((slide, position) => (
              <button
                key={slideKey(slide)}
                type="button"
                onClick={() => goTo(position)}
                aria-label={`Ir para o destaque ${position + 1}`}
                aria-current={position === index ? 'true' : undefined}
                className={`h-2 rounded-full transition-all ${position === index ? 'w-7 bg-gold-light' : 'w-2 bg-ivory/35 hover:bg-ivory/60'}`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => goTo(index + 1)}
            aria-label="Próximo destaque"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-ivory/30 transition hover:border-gold-light hover:text-gold-light"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
          {!reduced && (
            <button
              type="button"
              onClick={() => setPaused((value) => !value)}
              aria-label={paused ? 'Retomar a troca automática' : 'Pausar a troca automática'}
              className="flex h-10 w-10 items-center justify-center rounded-full text-ivory/60 transition hover:text-gold-light"
            >
              {paused ? <Play className="h-4 w-4" aria-hidden="true" /> : <Pause className="h-4 w-4" aria-hidden="true" />}
            </button>
          )}
        </div>
      )}
    </section>
  );
}
