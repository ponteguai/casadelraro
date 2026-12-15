'use client';

import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { ReviewForm } from './review-form';
import { StorefrontError, errorMessage, getReviewByCode, isAbortError, rateByCode, type ReviewForm as ReviewFormData } from '@/lib/storefront';
import { whatsappLink } from '@/lib/brand';

type State = { status: 'loading' } | { status: 'ready'; form: ReviewFormData } | { status: 'error'; message: string; notFound: boolean };

/** The page behind the review link the store sends after delivery (`/avaliar/<code>`). Private: loaded in the browser. */
export function ReviewPage({ code }: { code: string }) {
  const [state, setState] = useState<State>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    getReviewByCode(code, controller.signal)
      .then((form) => setState({ status: 'ready', form }))
      .catch((error: unknown) => {
        if (isAbortError(error)) return;
        const notFound = error instanceof StorefrontError && error.status === 404;
        setState({ status: 'error', notFound, message: notFound ? 'Link de avaliação não encontrado.' : errorMessage(error) });
      });
    return () => controller.abort();
  }, [code, attempt]);

  if (state.status === 'loading') {
    return (
      <div className="mx-auto max-w-xl space-y-4 px-4 py-14" aria-busy="true" aria-label="Carregando">
        <div className="skeleton h-12 w-2/3 rounded" />
        <div className="skeleton h-48 w-full rounded-2xl" />
      </div>
    );
  }

  if (state.status === 'error') {
    return (
      <div role="alert" className="mx-auto flex max-w-md flex-col items-center gap-4 px-4 py-24 text-center">
        <h1 className="font-display text-4xl text-ink">{state.notFound ? 'Link não encontrado' : 'Não foi possível carregar'}</h1>
        <p className="text-ink-soft">{state.notFound ? 'Confira o link que você recebeu ou fale com a gente.' : state.message}</p>
        {!state.notFound && (
          <button
            type="button"
            onClick={() => (setState({ status: 'loading' }), setAttempt((value) => value + 1))}
            className="inline-flex items-center gap-2 rounded-full border border-gold px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" /> Tentar novamente
          </button>
        )}
        <a href={whatsappLink('Olá! Gostaria de avaliar o meu pedido.')} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-gold-dark underline">
          Falar no WhatsApp
        </a>
      </div>
    );
  }

  const { form } = state;
  return (
    <div className="mx-auto max-w-xl px-4 py-10 sm:py-14">
      <p className="text-[11px] font-semibold uppercase tracking-[0.35em] text-gold">Avaliação</p>
      <h1 className="mt-2 font-display text-4xl text-ink sm:text-5xl">Pedido #{form.reference}</h1>
      <section aria-label="Sua avaliação" className="mt-8 rounded-2xl border border-sand bg-white/80 p-5 sm:p-6">
        <ReviewForm form={form} save={(input) => rateByCode(code, input)} />
      </section>
    </div>
  );
}
