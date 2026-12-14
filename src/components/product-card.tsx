import Link from 'next/link';
import { formatBRL, type Product } from '@/lib/storefront';
import { AddToCartButton } from './add-to-cart-button';
import { ProductImage } from './product-image';

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const href = '/produto/' + encodeURIComponent(product.id);
  // No viewport prefetch: each product page reads the API from the server, and a full catalog page would mean dozens of
  // server calls (one shared IP for the API's rate limit) per visitor.
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-sand/80 bg-white/70 shadow-[0_1px_0_rgba(23,19,14,0.04)] transition hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-24px_rgba(125,93,34,0.45)]">
      <Link href={href} prefetch={false} className="block" tabIndex={-1} aria-hidden="true">
        <ProductImage src={product.imageUrls[0]} hoverSrc={product.imageUrls[1]} alt={product.name} priority={priority} />
      </Link>
      <div className="flex flex-1 flex-col gap-3 p-4 sm:p-5">
        {product.brand && (
          <p className="-mb-2 text-[10px] font-semibold uppercase tracking-[0.25em] text-gold">{product.brand}</p>
        )}
        <h3 className="font-display text-lg leading-snug text-ink sm:text-xl">
          <Link href={href} prefetch={false} className="hover:text-gold-dark">
            {product.name}
          </Link>
        </h3>
        <p className="mt-auto text-lg font-semibold text-gold-dark">{formatBRL(product.priceCents)}</p>
        <AddToCartButton productId={product.id} productName={product.name} size="sm" />
      </div>
    </article>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-sand/80 bg-white/70" aria-hidden="true">
      <div className="skeleton aspect-[4/5]" />
      <div className="space-y-3 p-5">
        <div className="skeleton h-5 w-3/4 rounded" />
        <div className="skeleton h-5 w-1/3 rounded" />
        <div className="skeleton h-10 w-full rounded-full" />
      </div>
    </div>
  );
}
