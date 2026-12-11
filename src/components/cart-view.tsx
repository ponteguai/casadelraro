'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, Minus, Plus, RefreshCw, Trash2 } from 'lucide-react';
import { useCart } from '@/lib/cart-store';
import {
  StorefrontError,
  checkout,
  errorMessage,
  formatBRL,
  getProduct,
  isAbortError,
  isSafeRedirect,
  lookupPostalCode,
  MAX_QUANTITY,
  newIdempotencyKey,
  quoteCart,
  rememberOrderToken,
  type CartItem,
  type Quote,
} from '@/lib/storefront';
import {
  EMPTY_FORM,
  NOTES_MAX,
  POSTAL_CODE_FIELDS,
  UFS,
  applyPostalCodeAddress,
  digits,
  fieldFromApiMessage,
  formatCep,
  toCheckoutInput,
  validateCheckout,
  type CheckoutField,
  type CheckoutForm,
  type FieldErrors,
} from '@/lib/checkout-form';
import { checkoutButtonLabel, checkoutHint, paymentFlow } from '@/lib/payment-flow';
import { useStore } from './store-provider';
import { Ornament } from './ornament';

type QuoteState =
  | { key: string; status: 'ready'; quote: Quote }
  | { key: string; status: 'error'; message: string };

function cartKey(items: CartItem[]): string {
  return items.map((line) => `${line.productId}:${line.quantity}`).join(',');
}

export function CartView() {
  const { items, setQty, remove, clear } = useCart();
  const { profile } = useStore();
  const flow = paymentFlow(profile);
  const router = useRouter();

  const key = cartKey(items);
  const [quoteState, setQuoteState] = useState<QuoteState | null>(null);
  const [quoteAttempt, setQuoteAttempt] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);

  const [form, setForm] = useState<CheckoutForm>(EMPTY_FORM);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [redirecting, setRedirecting] = useState(false);
  const idempotencyKey = useRef<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  // Address fields the buyer typed: a CEP lookup never overwrites them
  const editedAddress = useRef(new Set<CheckoutField>());
  const [cepLookup, setCepLookup] = useState<{ cep: string; status: 'loading' | 'found' | 'not-found' | 'failed' } | null>(null);
  const cepDigits = digits(form.postalCode);
  const lookupCep = form.delivery === 'shipping' && cepDigits.length === 8 ? cepDigits : null;

  useEffect(() => {
    if (!lookupCep) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setCepLookup({ cep: lookupCep, status: 'loading' });
      try {
        const address = await lookupPostalCode(lookupCep, controller.signal);
        if (!address) {
          setCepLookup({ cep: lookupCep, status: 'not-found' });
          return;
        }
        setForm((current) => applyPostalCodeAddress(current, address, editedAddress.current).form);
        setCepLookup({ cep: lookupCep, status: 'found' });
        // After the fill, the next thing to type is the house number
        requestAnimationFrame(() => {
          const number = formRef.current?.querySelector<HTMLInputElement>('[name="number"]');
          if (number && number.value === '') number.focus();
        });
      } catch (error) {
        if (!isAbortError(error)) setCepLookup({ cep: lookupCep, status: 'failed' });
      }
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [lookupCep]);

  const cepStatus = cepLookup && cepLookup.cep === lookupCep ? cepLookup.status : null;

  // A different cart is a different checkout attempt.
  useEffect(() => {
    idempotencyKey.current = null;
  }, [key]);

  useEffect(() => {
    if (items.length === 0) return;
    const controller = new AbortController();
    const requestKey = `${key}#${quoteAttempt}`;
    const timer = setTimeout(async () => {
      try {
        const quote = await quoteCart(items, controller.signal);
        setQuoteState({ key: requestKey, status: 'ready', quote });
      } catch (error) {
        if (isAbortError(error)) return;
        if (error instanceof StorefrontError && error.status === 400) {
          const removed = await dropUnavailable(items, controller.signal);
          if (controller.signal.aborted) return;
          if (removed.length > 0) {
            removed.forEach((productId) => remove(productId));
            setNotice(
              removed.length === 1
                ? 'Um perfume do seu carrinho não está mais disponível e foi removido.'
                : `${removed.length} perfumes do seu carrinho não estão mais disponíveis e foram removidos.`,
            );
            return;
          }
        }
        setQuoteState({ key: requestKey, status: 'error', message: errorMessage(error) });
      }
    }, 300);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
    // `items` is represented by `key`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, quoteAttempt, remove]);

  const currentQuote = quoteState?.key === `${key}#${quoteAttempt}` ? quoteState : null;
  const quote = currentQuote?.status === 'ready' ? currentQuote.quote : null;
  const quoteLines = useMemo(() => new Map(quote?.lines.map((line) => [line.productId, line]) ?? []), [quote]);

  const update = (field: CheckoutField, value: string) => {
    if ((POSTAL_CODE_FIELDS as readonly CheckoutField[]).includes(field)) editedAddress.current.add(field);
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => (current[field] ? { ...current, [field]: undefined } : current));
  };

  const focusField = (field: CheckoutField) => {
    formRef.current?.querySelector<HTMLElement>(`[name="${field}"]`)?.focus();
  };

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (submitting || items.length === 0) return;
    setSubmitError(null);

    const found = validateCheckout(form);
    setErrors(found);
    const first = Object.keys(found)[0] as CheckoutField | undefined;
    if (first) {
      focusField(first);
      return;
    }
    if (!quote) {
      setSubmitError('Aguarde o cálculo do total do pedido.');
      return;
    }

    idempotencyKey.current ??= newIdempotencyKey();
    setSubmitting(true);
    try {
      const result = await checkout(toCheckoutInput(form, items), idempotencyKey.current);
      rememberOrderToken(result.token);
      setRedirecting(true);
      clear();
      idempotencyKey.current = null;
      if (isSafeRedirect(result.checkoutUrl)) {
        window.location.assign(result.checkoutUrl);
        return;
      }
      const issue = result.onlinePayments === false ? 'not_available' : result.paymentIssue;
      const query = issue ? `?novo=1&pagamento=${issue}` : '?novo=1';
      router.push(`/pedido/${encodeURIComponent(result.token)}${query}`);
    } catch (error) {
      setSubmitting(false);
      const retryable = error instanceof StorefrontError && (error.status === 0 || error.status === 429 || error.status >= 500);
      // Only an unanswered or transient attempt may be retried with the same key; anything else is a new attempt.
      if (!retryable) idempotencyKey.current = null;
      if (error instanceof StorefrontError && error.status === 400) {
        const field = fieldFromApiMessage(error.message);
        if (field) {
          setErrors((current) => ({ ...current, [field]: error.message }));
          focusField(field);
          return;
        }
        setQuoteAttempt((value) => value + 1);
      }
      setSubmitError(errorMessage(error));
    }
  };

  if (redirecting) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center" role="status">
        <h1 className="font-display text-4xl text-ink">Pedido recebido!</h1>
        <Ornament className="mt-6" />
        <p className="mt-6 text-ink-soft">Redirecionando…</p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
        <h1 className="font-display text-4xl text-ink">Seu carrinho está vazio</h1>
        {notice && (
          <p role="status" className="mt-4 text-sm text-ink-soft">
            {notice}
          </p>
        )}
        <Ornament className="mt-6" />
        <Link
          href="/perfumes"
          className="bg-gold-gradient mt-8 inline-flex h-12 items-center rounded-full px-8 text-xs font-semibold uppercase tracking-[0.25em] text-white"
        >
          Ver perfumes
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <h1 className="font-display text-4xl text-ink sm:text-5xl">Seu carrinho</h1>
      {notice && (
        <p role="status" className="mt-4 rounded-xl bg-blush px-4 py-3 text-sm text-ink">
          {notice}
        </p>
      )}

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_420px]">
        <section aria-labelledby="itens-title">
          <h2 id="itens-title" className="sr-only">
            Itens
          </h2>
          <ul className="divide-y divide-sand rounded-2xl border border-sand bg-white/70">
            {items.map((item) => {
              const line = quoteLines.get(item.productId);
              return (
                <li key={item.productId} className="flex flex-wrap items-center gap-4 p-4 sm:p-5">
                  <div className="min-w-0 flex-1">
                    {line ? (
                      <Link href={`/produto/${encodeURIComponent(item.productId)}`} className="font-display text-xl text-ink hover:text-gold-dark">
                        {line.name}
                      </Link>
                    ) : (
                      <span className="skeleton block h-6 w-48 rounded" aria-label="Carregando" />
                    )}
                    <p className="mt-1 text-sm text-ink-soft">{line ? `${formatBRL(line.unitPriceCents)} cada` : ' '}</p>
                  </div>

                  <div className="inline-flex h-10 items-center rounded-full border border-sand bg-white" role="group" aria-label="Quantidade">
                    <button
                      type="button"
                      onClick={() => setQty(item.productId, item.quantity - 1)}
                      className="flex h-10 w-10 items-center justify-center"
                      aria-label="Diminuir quantidade"
                    >
                      <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => setQty(item.productId, item.quantity + 1)}
                      disabled={item.quantity >= MAX_QUANTITY}
                      className="flex h-10 w-10 items-center justify-center disabled:opacity-40"
                      aria-label="Aumentar quantidade"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <p className="w-28 text-right font-semibold text-ink">{line ? formatBRL(line.lineTotalCents) : ''}</p>

                  <button
                    type="button"
                    onClick={() => remove(item.productId)}
                    className="flex h-10 w-10 items-center justify-center rounded-full text-ink-soft hover:bg-blush hover:text-red-700"
                    aria-label={line ? `Remover ${line.name}` : 'Remover item'}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="mt-4 flex items-center justify-between rounded-2xl bg-ink px-5 py-4 text-ivory">
            <span className="text-xs font-semibold uppercase tracking-[0.25em]">Total</span>
            <span className="text-2xl font-semibold text-gold-light" aria-live="polite">
              {quote ? formatBRL(quote.totalCents) : currentQuote?.status === 'error' ? '—' : 'Calculando…'}
            </span>
          </div>
          {currentQuote?.status === 'error' && (
            <div role="alert" className="mt-3 flex items-center justify-between gap-3 text-sm text-red-700">
              <span>{currentQuote.message}</span>
              <button
                type="button"
                onClick={() => setQuoteAttempt((value) => value + 1)}
                className="inline-flex items-center gap-1 font-semibold underline"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> Recalcular
              </button>
            </div>
          )}
          <p className="mt-3 text-xs text-ink-soft">Os valores são calculados pela loja no momento do pedido.</p>
        </section>

        <section aria-labelledby="checkout-title" className="rounded-2xl border border-sand bg-white/80 p-5 sm:p-7">
          <h2 id="checkout-title" className="font-display text-3xl text-ink">
            Finalizar pedido
          </h2>
          {profile?.testMode && (
            <p className="mt-3 rounded-lg bg-amber-100 px-3 py-2 text-xs text-amber-900">
              Loja em modo de teste: este será um pedido de teste e nenhum pagamento real será cobrado.
            </p>
          )}

          <form ref={formRef} onSubmit={onSubmit} noValidate className="mt-6 space-y-5">
            <fieldset className="space-y-4">
              <legend className="text-[11px] font-semibold uppercase tracking-[0.3em] text-gold-dark">Seus dados</legend>
              <Field label="Nome completo" name="name" value={form.name} error={errors.name} onChange={update} autoComplete="name" required />
              <Field
                label="WhatsApp / telefone"
                name="phone"
                value={form.phone}
                error={errors.phone}
                onChange={update}
                autoComplete="tel"
                inputMode="tel"
                placeholder="+55 11 99999-0000"
              />
              <Field label="E-mail" name="email" type="email" value={form.email} error={errors.email} onChange={update} autoComplete="email" />
              <p className="text-xs text-ink-soft">Informe pelo menos um contato: telefone ou e-mail.</p>
            </fieldset>

            <fieldset>
              <legend className="text-[11px] font-semibold uppercase tracking-[0.3em] text-gold-dark">Entrega</legend>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {(
                  [
                    ['shipping', 'Enviar para endereço'],
                    ['pickup', 'Retirar na loja'],
                  ] as const
                ).map(([value, label]) => (
                  <label
                    key={value}
                    className={`flex cursor-pointer items-center justify-center rounded-xl border px-3 py-3 text-center text-xs font-semibold uppercase tracking-[0.12em] transition has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-gold ${form.delivery === value ? 'border-gold bg-gold/10 text-gold-dark' : 'border-sand text-ink-soft'}`}
                  >
                    <input
                      type="radio"
                      name="delivery"
                      value={value}
                      checked={form.delivery === value}
                      onChange={() => update('delivery', value)}
                      className="sr-only"
                    />
                    {label}
                  </label>
                ))}
              </div>

              {form.delivery === 'shipping' ? (
                <div className="mt-4 grid grid-cols-6 gap-3">
                  <div className="col-span-6">
                    <Field
                      label="Quem vai receber"
                      name="recipientName"
                      value={form.recipientName}
                      error={errors.recipientName}
                      onChange={update}
                      autoComplete="shipping name"
                      required
                    />
                    {form.recipientName === '' && form.name !== '' && (
                      <button type="button" onClick={() => update('recipientName', form.name)} className="mt-1 text-xs font-semibold text-gold-dark underline">
                        Sou eu que vou receber
                      </button>
                    )}
                  </div>
                  <div className="col-span-3">
                    <Field
                      label="CEP"
                      name="postalCode"
                      value={form.postalCode}
                      error={errors.postalCode}
                      onChange={(field, value) => update(field, formatCep(value))}
                      autoComplete="shipping postal-code"
                      inputMode="numeric"
                      placeholder="00000-000"
                      required
                    />
                    <p className="mt-1 min-h-4 text-xs text-ink-soft" aria-live="polite">
                      {cepStatus === 'loading'
                        ? 'Buscando CEP…'
                        : cepStatus === 'found'
                          ? 'Endereço preenchido pelo CEP. Confira e informe o número.'
                          : cepStatus === 'not-found'
                            ? 'CEP não encontrado: preencha o endereço.'
                            : ''}
                    </p>
                  </div>
                  <div className="col-span-3">
                    <label htmlFor="state" className="mb-1 block text-xs font-medium text-ink-soft">
                      Estado <span aria-hidden="true">*</span>
                    </label>
                    <select
                      id="state"
                      name="state"
                      value={form.state}
                      onChange={(event) => update('state', event.target.value)}
                      autoComplete="shipping address-level1"
                      aria-invalid={Boolean(errors.state)}
                      aria-describedby={errors.state ? 'state-error' : undefined}
                      className={inputClass(Boolean(errors.state))}
                    >
                      <option value="">UF</option>
                      {UFS.map((uf) => (
                        <option key={uf} value={uf}>
                          {uf}
                        </option>
                      ))}
                    </select>
                    {errors.state && (
                      <p id="state-error" className="mt-1 text-xs text-red-700">
                        {errors.state}
                      </p>
                    )}
                  </div>
                  <div className="col-span-6">
                    <Field label="Rua" name="street" value={form.street} error={errors.street} onChange={update} autoComplete="shipping address-line1" required />
                  </div>
                  <div className="col-span-2">
                    <Field label="Número" name="number" value={form.number} error={errors.number} onChange={update} required />
                  </div>
                  <div className="col-span-4">
                    <Field label="Complemento" name="complement" value={form.complement} error={errors.complement} onChange={update} autoComplete="shipping address-line2" />
                  </div>
                  <div className="col-span-3">
                    <Field label="Bairro" name="neighborhood" value={form.neighborhood} error={errors.neighborhood} onChange={update} required />
                  </div>
                  <div className="col-span-3">
                    <Field label="Cidade" name="city" value={form.city} error={errors.city} onChange={update} autoComplete="shipping address-level2" required />
                  </div>
                </div>
              ) : (
                <p className="mt-4 rounded-xl bg-marble px-4 py-3 text-sm text-ink-soft">
                  Retirada na nossa loja. Vamos combinar os detalhes pelo contato informado.
                </p>
              )}
            </fieldset>

            <div>
              <label htmlFor="notes" className="mb-1 block text-xs font-medium text-ink-soft">
                Observações (opcional)
              </label>
              <textarea
                id="notes"
                name="notes"
                rows={3}
                maxLength={NOTES_MAX}
                value={form.notes}
                onChange={(event) => update('notes', event.target.value)}
                aria-invalid={Boolean(errors.notes)}
                className={inputClass(Boolean(errors.notes)) + ' h-auto py-3'}
              />
              {errors.notes && <p className="mt-1 text-xs text-red-700">{errors.notes}</p>}
            </div>

            {submitError && (
              <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
                {submitError}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting || !quote}
              className="bg-gold-gradient inline-flex h-13 w-full items-center justify-center gap-2 rounded-full text-xs font-semibold uppercase tracking-[0.25em] text-white shadow-[0_12px_30px_-12px_rgba(125,93,34,0.8)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {flow === 'online' && <Lock className="h-4 w-4" aria-hidden="true" />}
              {submitting ? 'Enviando pedido…' : checkoutButtonLabel(flow, quote ? quote.totalCents : null)}
            </button>
            {checkoutHint(flow) && <p className="text-center text-xs text-ink-soft">{checkoutHint(flow)}</p>}
          </form>
        </section>
      </div>
    </div>
  );
}

/** Finds the cart lines whose product no longer exists in the store (404). */
async function dropUnavailable(items: CartItem[], signal: AbortSignal): Promise<string[]> {
  const results = await Promise.allSettled(items.map((item) => getProduct(item.productId, { signal })));
  return items
    .filter((_, index) => {
      const result = results[index];
      return result?.status === 'rejected' && result.reason instanceof StorefrontError && result.reason.status === 404;
    })
    .map((item) => item.productId);
}

function inputClass(invalid: boolean): string {
  return `h-11 w-full rounded-xl border bg-white px-3 text-sm outline-none transition focus:border-gold ${invalid ? 'border-red-500' : 'border-sand'}`;
}

function Field({
  label,
  name,
  value,
  error,
  onChange,
  type = 'text',
  required = false,
  ...rest
}: {
  label: string;
  name: CheckoutField;
  value: string;
  error?: string;
  onChange: (field: CheckoutField, value: string) => void;
  type?: string;
  required?: boolean;
  autoComplete?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>['inputMode'];
  placeholder?: string;
}) {
  const errorId = `${name}-error`;
  return (
    <div>
      <label htmlFor={name} className="mb-1 block text-xs font-medium text-ink-soft">
        {label} {required && <span aria-hidden="true">*</span>}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={(event) => onChange(name, event.target.value)}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        aria-required={required}
        maxLength={200}
        className={inputClass(Boolean(error))}
        {...rest}
      />
      {error && (
        <p id={errorId} className="mt-1 text-xs text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
