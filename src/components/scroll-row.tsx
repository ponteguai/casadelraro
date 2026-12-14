'use client';

import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

/**
 * Horizontal row of cards that snaps while scrolling. Touch and trackpad scroll it natively; the arrows (shown from
 * the `md` breakpoint) move it by most of its visible width.
 */
export function ScrollRow({ label, children }: { label: string; children: React.ReactNode }) {
  const row = useRef<HTMLUListElement>(null);

  const scroll = (direction: 1 | -1) => {
    const element = row.current;
    if (!element) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    element.scrollBy({ left: direction * element.clientWidth * 0.85, behavior: reduced ? 'auto' : 'smooth' });
  };

  return (
    <div className="relative">
      <ul ref={row} aria-label={label} className="no-scrollbar relative -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:gap-5 sm:px-6">
        {children}
      </ul>
      <button
        type="button"
        onClick={() => scroll(-1)}
        aria-label="Ver anteriores"
        className="absolute -left-2 top-1/3 hidden h-11 w-11 items-center justify-center rounded-full border border-sand bg-ivory/95 text-ink shadow-md transition hover:border-gold hover:text-gold md:flex"
      >
        <ChevronLeft className="h-5 w-5" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={() => scroll(1)}
        aria-label="Ver próximos"
        className="absolute -right-2 top-1/3 hidden h-11 w-11 items-center justify-center rounded-full border border-sand bg-ivory/95 text-ink shadow-md transition hover:border-gold hover:text-gold md:flex"
      >
        <ChevronRight className="h-5 w-5" aria-hidden="true" />
      </button>
    </div>
  );
}
