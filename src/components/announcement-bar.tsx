'use client';

import { useEffect, useState } from 'react';
import { Pause, Play } from 'lucide-react';

export interface Announcement {
  text: string;
  href?: string;
}

const ROTATE_MS = 5000;

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return reduced;
}

function Message({ item }: { item: Announcement }) {
  return item.href ? (
    <a href={item.href} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:text-gold-light hover:underline">
      {item.text}
    </a>
  ) : (
    <span>{item.text}</span>
  );
}

/**
 * Thin strip above the header with short store messages. They rotate every few seconds; hovering, focusing or the
 * pause button stops the rotation, and with reduced motion every message is shown at once instead.
 */
export function AnnouncementBar({ items }: { items: readonly Announcement[] }) {
  const reduced = usePrefersReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [engaged, setEngaged] = useState(false);
  const running = items.length > 1 && !reduced && !paused && !engaged;

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setIndex((current) => (current + 1) % items.length), ROTATE_MS);
    return () => clearInterval(timer);
  }, [running, items.length]);

  if (items.length === 0) return null;

  return (
    <div
      role="region"
      aria-label="Avisos da loja"
      className="bg-ink text-ivory"
      onMouseEnter={() => setEngaged(true)}
      onMouseLeave={() => setEngaged(false)}
      onFocus={() => setEngaged(true)}
      onBlur={() => setEngaged(false)}
    >
      <div className="mx-auto flex min-h-9 max-w-6xl items-center justify-center gap-4 px-4 py-1.5 text-[10px] font-medium uppercase tracking-[0.22em] sm:text-[11px]">
        {reduced ? (
          <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-1">
            {items.map((item) => (
              <li key={item.text}>
                <Message item={item} />
              </li>
            ))}
          </ul>
        ) : (
          <p key={index} className="animate-fade-in text-center">
            <Message item={items[index] ?? items[0]!} />
          </p>
        )}
        {items.length > 1 && !reduced && (
          <button
            type="button"
            onClick={() => setPaused((current) => !current)}
            aria-label={paused ? 'Retomar a troca de avisos' : 'Pausar a troca de avisos'}
            className="shrink-0 rounded-full p-1 text-sand/70 transition hover:text-gold-light"
          >
            {paused ? <Play className="h-3 w-3" aria-hidden="true" /> : <Pause className="h-3 w-3" aria-hidden="true" />}
          </button>
        )}
      </div>
    </div>
  );
}
