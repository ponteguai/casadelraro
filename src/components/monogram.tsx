import { useId } from 'react';

/** Vector emblem inspired by the store's Instagram monogram: perfume atomizer, gold "CR" and the store name. */
export function Monogram({ className = '', title = 'Casa del Raro' }: { className?: string; title?: string }) {
  const id = useId().replace(/:/g, '');
  const gold = `gold-${id}`;
  const marble = `marble-${id}`;
  return (
    <svg viewBox="0 0 400 400" role="img" aria-label={title} className={className}>
      <defs>
        <linearGradient id={gold} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7d5d22" />
          <stop offset="0.35" stopColor="#c9a24f" />
          <stop offset="0.5" stopColor="#f3e1a6" />
          <stop offset="0.68" stopColor="#b08a3e" />
          <stop offset="1" stopColor="#6e511c" />
        </linearGradient>
        <radialGradient id={marble} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.6" stopColor="#f3eee5" />
          <stop offset="1" stopColor="#e4dacb" />
        </radialGradient>
      </defs>

      <circle cx="200" cy="200" r="196" fill={`url(#${marble})`} />
      <g fill="none" stroke="#b7a98f" strokeOpacity="0.35" strokeWidth="1.2">
        <path d="M30 120c60 10 90 60 160 50s100 40 180 20" />
        <path d="M60 300c40-30 90-10 130-40s80-50 150-30" />
        <path d="M120 40c10 40 40 60 30 110" />
      </g>
      <circle cx="200" cy="200" r="186" fill="none" stroke={`url(#${gold})`} strokeWidth="1.5" strokeOpacity="0.7" />

      {/* atomizer */}
      <g fill="none" stroke={`url(#${gold})`} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M186 64h28v14h-28z" />
        <path d="M193 78v10h14V78" />
        <path d="M178 88h44l10 22-32 18-32-18z" />
        <path d="M178 110h54M190 88l-6 22 16 18 16-18-6-22" />
        <path d="M214 70c14-6 26-4 38 4" />
      </g>
      <g fill="#d9bd78" opacity="0.8">
        <circle cx="262" cy="70" r="2.2" />
        <circle cx="274" cy="62" r="1.6" />
        <circle cx="270" cy="80" r="1.4" />
        <circle cx="284" cy="72" r="1.2" />
      </g>

      <text
        x="200"
        y="262"
        textAnchor="middle"
        fill={`url(#${gold})`}
        style={{ fontFamily: 'var(--font-cormorant), serif', fontSize: 150, fontWeight: 600, letterSpacing: '-14px' }}
      >
        CR
      </text>
      <text
        x="200"
        y="316"
        textAnchor="middle"
        fill={`url(#${gold})`}
        style={{ fontFamily: 'var(--font-cormorant), serif', fontSize: 25, fontWeight: 600, letterSpacing: '4px' }}
      >
        CASA DEL RARO
      </text>
    </svg>
  );
}
