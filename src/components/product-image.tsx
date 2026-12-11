import { Diamond } from './ornament';

/** Fixed aspect-ratio product picture with a branded placeholder when the product has no image. */
export function ProductImage({
  src,
  alt,
  priority = false,
  className = '',
}: {
  src: string | undefined;
  alt: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    <div className={'bg-marble relative aspect-[4/5] overflow-hidden ' + className}>
      {src ? (
        <img
          src={src}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
        />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-gold" role="img" aria-label={alt}>
          <Diamond className="h-6 w-8" />
          <span className="font-display text-sm uppercase tracking-[0.3em] text-gold-dark/70">Casa del Raro</span>
        </div>
      )}
    </div>
  );
}
