export function Diamond({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 18" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="1.2">
      <path d="M5 1h14l4 5-11 11L1 6z" />
      <path d="M1 6h22M8 1 6 6l6 11 6-11-2-5M12 1 9 6M12 1l3 5" />
    </svg>
  );
}

/** The gold rule with a diamond in the middle, as on the store's Instagram posts. */
export function Ornament({ className = '' }: { className?: string }) {
  return (
    <div className={'flex items-center justify-center gap-3 text-gold ' + className} aria-hidden="true">
      <span className="gold-rule w-16 sm:w-24" />
      <Diamond className="h-3.5 w-4.5" />
      <span className="gold-rule w-16 sm:w-24" />
    </div>
  );
}
