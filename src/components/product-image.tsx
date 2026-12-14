import { Diamond } from './ornament';

/** Fixed aspect-ratio product picture with a branded placeholder when the product has no image. `hoverSrc` is a second photo shown on hover. */
export function ProductImage({
  src,
  hoverSrc,
  alt,
  priority = false,
  className = '',
}: {
  src: string | undefined;
  hoverSrc?: string;
  alt: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    <div className={'bg-marble relative aspect-[4/5] overflow-hidden ' + className}>
      {src ? (
        <>
          <img
            src={src}
            alt={alt}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            referrerPolicy="no-referrer"
            className={
              'absolute inset-0 h-full w-full object-cover transition duration-700 ' + (hoverSrc ? 'group-hover:opacity-0' : 'group-hover:scale-[1.04]')
            }
          />
          {hoverSrc && (
            <img
              src={hoverSrc}
              alt=""
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="absolute inset-0 h-full w-full object-cover opacity-0 transition duration-700 group-hover:opacity-100"
            />
          )}
        </>
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-gold" role="img" aria-label={alt}>
          <Diamond className="h-6 w-8" />
          <span className="font-display text-sm uppercase tracking-[0.3em] text-gold-dark/70">Casa del Raro</span>
        </div>
      )}
    </div>
  );
}
