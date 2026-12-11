'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowLeft, Minus, Plus, RefreshCw, Truck } from 'lucide-react';
import { errorMessage, formatBRL, getProduct, isAbortError, MAX_QUANTITY, type Product } from '@/lib/storefront';
import { whatsappLink } from '@/lib/brand';
import { brandPageSlug } from '@/lib/site-brands';
import { AddToCartButton } from './add-to-cart-button';
import { Ornament } from './ornament';
import { ProductImage } from './product-image';

type State = { status: 'ready'; product: Product } | { status: 'loading' } | { status: 'error'; message: string; notFound: boolean };

export function ProductDetail({ id, initial }: { id: string; initial: Product | null }) {
  const [state, setState] = useState<State>(initial ? { status: 'ready', product: initial } : { status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (initial && attempt === 0) return;
    const controller = new AbortController();
    getProduct(id, { signal: controller.signal })
      .then((product) => setState({ status: 'ready', product }))
      .catch((error: unknown) => {
        if (isAbortError(error)) return;
        const notFound = typeof error === 'object' && error !== null && (error as { status?: number }).status === 404;
        setState({ status: 'error', message: notFound ? 'Este perfume não está mais disponível.' : errorMessage(error), notFound });
      });
    return () => controller.abort();
  }, [id, initial, attempt]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <Link href="/perfumes" className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-ink-soft hover:text-gold-dark">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Voltar aos perfumes
      </Link>

      {state.status === 'loading' && <DetailSkeleton />}

      {state.status === 'error' && (
        <div role="alert" className="mx-auto mt-12 flex max-w-md flex-col items-center gap-4 rounded-2xl border border-sand bg-white/70 p-10 text-center">
          <p className="text-ink-soft">{state.message}</p>
          {state.notFound ? (
            <Link href="/perfumes" className="rounded-full bg-ink px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-ivory">
              Ver outros perfumes
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => {
                setState({ status: 'loading' });
                setAttempt((value) => value + 1);
              }}
              className="inline-flex items-center gap-2 rounded-full border border-gold px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" /> Tentar novamente
            </button>
          )}
        </div>
      )}

      {state.status === 'ready' && <Detail key={state.product.id} product={state.product} />}
    </div>
  );
}

function Detail({ product }: { product: Product }) {
  const [selected, setSelected] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const images = product.imageUrls;

  return (
    <div className="mt-8 grid gap-10 md:grid-cols-2 md:gap-14">
      <div>
        <ProductImage src={images[selected]} alt={product.name} priority className="rounded-3xl border border-sand" />
        {images.length > 1 && (
          <ul className="mt-4 grid grid-cols-5 gap-3" aria-label="Fotos do produto">
            {images.slice(0, 10).map((url, index) => (
              <li key={url + index}>
                <button
                  type="button"
                  onClick={() => setSelected(index)}
                  aria-label={`Ver foto ${index + 1}`}
                  aria-pressed={index === selected}
                  className={`block w-full overflow-hidden rounded-xl border-2 transition ${index === selected ? 'border-gold' : 'border-transparent opacity-70 hover:opacity-100'}`}
                >
                  <ProductImage src={url} alt="" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex flex-col">
        {product.brand ? (
          <Link href={`/marcas/${brandPageSlug(product.brand)}`} className="text-[11px] font-semibold uppercase tracking-[0.4em] text-gold hover:text-gold-dark">
            {product.brand}
          </Link>
        ) : (
          <p className="text-[11px] font-semibold uppercase tracking-[0.4em] text-gold">Perfume importado</p>
        )}
        <h1 className="mt-3 font-display text-4xl leading-tight text-ink sm:text-5xl">{product.name}</h1>
        <p className="mt-5 text-3xl font-semibold text-gold-dark">{formatBRL(product.priceCents)}</p>
        <Ornament className="mt-6 justify-start" />

        {product.description && (
          <p className="mt-6 whitespace-pre-line text-base leading-relaxed text-ink-soft">{product.description}</p>
        )}

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="inline-flex h-12 items-center self-start rounded-full border border-sand bg-white" role="group" aria-label="Quantidade">
            <button
              type="button"
              onClick={() => setQuantity((value) => Math.max(1, value - 1))}
              disabled={quantity <= 1}
              className="flex h-12 w-12 items-center justify-center disabled:opacity-40"
              aria-label="Diminuir quantidade"
            >
              <Minus className="h-4 w-4" aria-hidden="true" />
            </button>
            <span className="w-10 text-center font-semibold" aria-live="polite">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((value) => Math.min(MAX_QUANTITY, value + 1))}
              className="flex h-12 w-12 items-center justify-center"
              aria-label="Aumentar quantidade"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <div className="flex-1">
            <AddToCartButton productId={product.id} productName={product.name} quantity={quantity} />
          </div>
        </div>

        <Link
          href="/carrinho"
          className="mt-3 text-center text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark underline-offset-4 hover:underline"
        >
          Ir para o carrinho
        </Link>

        <ul className="mt-10 space-y-3 border-t border-sand pt-6 text-sm text-ink-soft">
          <li className="flex items-center gap-3">
            <Truck className="h-4 w-4 text-gold" aria-hidden="true" /> Enviamos para todo o Brasil
          </li>
          <li>
            Compra no atacado?{' '}
            <a
              href={whatsappLink(`Olá! Tenho interesse no ${product.name} (SKU ${product.sku}) no atacado.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-gold-dark underline underline-offset-4"
            >
              Fale com a gente no WhatsApp
            </a>
          </li>
          {product.tags && product.tags.length > 0 && (
            <li className="flex flex-wrap gap-2" aria-label="Categorias">
              {product.tags.map((tag) => (
                <Link
                  key={tag}
                  href={`/perfumes?tag=${encodeURIComponent(tag)}`}
                  className="rounded-full border border-sand px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.15em] text-ink-soft hover:border-gold hover:text-gold-dark"
                >
                  {tag}
                </Link>
              ))}
            </li>
          )}
          <li className="text-xs uppercase tracking-[0.2em] text-ink-soft/70">SKU {product.sku}</li>
        </ul>
      </div>
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="mt-8 grid gap-10 md:grid-cols-2" aria-busy="true" aria-label="Carregando perfume">
      <div className="skeleton aspect-[4/5] rounded-3xl" />
      <div className="space-y-4">
        <div className="skeleton h-4 w-32 rounded" />
        <div className="skeleton h-12 w-3/4 rounded" />
        <div className="skeleton h-8 w-40 rounded" />
        <div className="skeleton h-24 w-full rounded" />
        <div className="skeleton h-12 w-full rounded-full" />
      </div>
    </div>
  );
}
