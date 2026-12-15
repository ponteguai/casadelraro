'use client';

import { useState } from 'react';
import { Star } from 'lucide-react';
import { reviewErrorMessage, type ReviewForm as ReviewFormData, type ReviewInput } from '../lib/storefront';

const MAX_COMMENT = 1000;
const LABELS = ['Ruim', 'Fraco', 'Bom', 'Muito bom', 'Excelente'] as const;

/** The buyer rates the order: 1 to 5 stars and an optional comment. Rating again replaces the earlier review. */
export function ReviewForm({ form, save }: { form: ReviewFormData; save: (input: ReviewInput) => Promise<ReviewFormData> }) {
  const [current, setCurrent] = useState(form);
  const [rating, setRating] = useState(form.review?.rating ?? 0);
  const [comment, setComment] = useState(form.review?.comment ?? '');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  if (!current.canReview) {
    return (
      <p className="text-sm text-ink-soft">
        Você poderá avaliar o pedido <strong className="text-ink">#{current.reference}</strong> depois que ele for entregue.
      </p>
    );
  }

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (rating < 1) {
      setError('Escolha de 1 a 5 estrelas.');
      return;
    }
    setPending(true);
    setError(null);
    setSaved(false);
    try {
      setCurrent(await save({ rating, comment: comment.trim() === '' ? null : comment }));
      setSaved(true);
    } catch (failure) {
      setError(reviewErrorMessage(failure));
    }
    setPending(false);
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <fieldset>
        <legend className="text-sm font-semibold text-ink">Como foi o seu pedido?</legend>
        <div className="mt-2 flex flex-wrap items-center gap-1" role="radiogroup" aria-label="Sua nota, de 1 a 5 estrelas">
          {[1, 2, 3, 4, 5].map((value) => (
            <label key={value} className="relative cursor-pointer rounded-md p-1 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-gold">
              <input
                type="radio"
                name="rating"
                value={value}
                checked={rating === value}
                onChange={() => setRating(value)}
                className="peer sr-only"
                aria-label={`${value} ${value === 1 ? 'estrela' : 'estrelas'}: ${LABELS[value - 1]}`}
              />
              <Star aria-hidden="true" className={`h-9 w-9 transition ${value <= rating ? 'fill-gold text-gold' : 'text-sand hover:text-gold-light'}`} />
            </label>
          ))}
          {rating > 0 && <span className="ml-2 text-sm font-semibold text-gold-dark">{LABELS[rating - 1]}</span>}
        </div>
      </fieldset>

      <div>
        <label htmlFor="review-comment" className="text-sm font-semibold text-ink">
          Comentário <span className="font-normal text-ink-soft">(opcional)</span>
        </label>
        <textarea
          id="review-comment"
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          maxLength={MAX_COMMENT}
          rows={4}
          placeholder="Conte o que você achou do perfume e da entrega."
          className="mt-2 block w-full rounded-xl border border-sand bg-white p-3 text-sm text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold"
        />
        <p className="mt-1 text-xs text-ink-soft">
          {comment.length}/{MAX_COMMENT}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={pending}
          className="bg-gold-gradient inline-flex h-12 items-center justify-center rounded-full px-9 text-xs font-semibold uppercase tracking-[0.25em] text-white disabled:opacity-60"
        >
          {pending ? 'Enviando…' : current.review ? 'Atualizar avaliação' : 'Enviar avaliação'}
        </button>
        <p role="status" aria-live="polite" className={saved ? 'text-sm font-semibold text-gold-dark' : 'sr-only'}>
          {saved ? 'Obrigado pela sua avaliação!' : ''}
        </p>
      </div>

      <div role="alert" aria-live="assertive" className={error ? 'rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800' : 'sr-only'}>
        {error}
      </div>
    </form>
  );
}
