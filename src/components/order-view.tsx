'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, ExternalLink, Package, RefreshCw } from 'lucide-react';
import {
  StorefrontError,
  createPaymentLink,
  errorMessage,
  formatBRL,
  getOrder,
  getOrderReview,
  isAbortError,
  isSafeRedirect,
  rateOrder,
  rememberOrderToken,
  type OrderStatus,
  type PublicOrder,
  type ReviewForm as ReviewFormData,
  type Shipment,
  type ShipmentStatus,
} from '@/lib/storefront';
import { whatsappLink } from '@/lib/brand';
import { orderStatusLabel, paymentFlow } from '@/lib/payment-flow';
import { Ornament } from './ornament';
import { ReviewForm } from './review-form';

const SHIPMENT_STATUS: Record<ShipmentStatus, string> = {
  pending: 'Aguardando envio',
  posted: 'Postado',
  in_transit: 'Em trânsito',
  delivered: 'Entregue',
  failed: 'Problema na entrega',
};

const PAYMENT_STATUS: Record<string, string> = {
  pending: 'Pendente',
  paid: 'Pago',
  failed: 'Falhou',
  canceled: 'Cancelado',
  partially_refunded: 'Parcialmente reembolsado',
  refunded: 'Reembolsado',
};

const STEPS: OrderStatus[] = ['pending_payment', 'paid', 'in_fulfillment', 'completed'];

const dateTime = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' });

function formatDate(value: string): string {
  // YYYY-MM-DD dates are calendar days: show them without a timezone shift.
  const day = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (day) return `${day[3]}/${day[2]}/${day[1]}`;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? value : dateTime.format(parsed);
}

type State =
  | { status: 'loading' }
  | { status: 'ready'; order: PublicOrder }
  | { status: 'error'; message: string; notFound: boolean };

const REFRESH_COOLDOWN_MS = 30_000;

export function OrderView({
  token,
  justPlaced,
  paymentIssue,
}: {
  token: string;
  justPlaced: boolean;
  paymentIssue: 'not_available' | 'gateway_error' | null;
}) {
  const [state, setState] = useState<State>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const [refreshedAt, setRefreshedAt] = useState(0);
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState<string | null>(null);
  const [reviewForm, setReviewForm] = useState<ReviewFormData | null>(null);
  // The review is an extra (and needs API 0.6.0): the page works without it, and it is read again when a shipment changes
  const shipmentsKey = state.status === 'ready' ? state.order.shipments.map((shipment) => shipment.status).join(',') : null;

  useEffect(() => {
    if (shipmentsKey === null) return;
    const controller = new AbortController();
    getOrderReview(token, controller.signal)
      .then(setReviewForm)
      .catch(() => undefined);
    return () => controller.abort();
  }, [token, shipmentsKey]);

  useEffect(() => {
    const controller = new AbortController();
    getOrder(token, controller.signal)
      .then((order) => {
        rememberOrderToken(token);
        setState({ status: 'ready', order });
      })
      .catch((error: unknown) => {
        if (isAbortError(error)) return;
        const notFound = error instanceof StorefrontError && error.status === 404;
        setState({ status: 'error', message: notFound ? 'Pedido não encontrado.' : errorMessage(error), notFound });
      });
    return () => controller.abort();
  }, [token, attempt]);

  const refresh = () => {
    const now = Date.now();
    if (now - refreshedAt < REFRESH_COOLDOWN_MS && state.status === 'ready') return;
    setRefreshedAt(now);
    setAttempt((value) => value + 1);
  };

  const pay = async (existing: string | null) => {
    setPayError(null);
    if (isSafeRedirect(existing)) {
      window.location.assign(existing);
      return;
    }
    setPaying(true);
    try {
      const { checkoutUrl } = await createPaymentLink(token);
      if (isSafeRedirect(checkoutUrl)) {
        window.location.assign(checkoutUrl);
        return;
      }
      setPayError('O pagamento online não está disponível agora. Fale com a loja pelo WhatsApp.');
    } catch (error) {
      setPayError(
        error instanceof StorefrontError && error.status === 422
          ? 'Este pedido não está mais aguardando pagamento.'
          : errorMessage(error),
      );
      if (error instanceof StorefrontError && error.status === 422) setAttempt((value) => value + 1);
    }
    setPaying(false);
  };

  if (state.status === 'loading') {
    return (
      <div className="mx-auto max-w-3xl space-y-4 px-4 py-14" aria-busy="true" aria-label="Carregando pedido">
        <div className="skeleton h-12 w-2/3 rounded" />
        <div className="skeleton h-24 w-full rounded-2xl" />
        <div className="skeleton h-48 w-full rounded-2xl" />
      </div>
    );
  }

  if (state.status === 'error') {
    return (
      <div role="alert" className="mx-auto flex max-w-md flex-col items-center gap-4 px-4 py-24 text-center">
        <h1 className="font-display text-4xl text-ink">{state.notFound ? 'Pedido não encontrado' : 'Não foi possível carregar'}</h1>
        <p className="text-ink-soft">{state.notFound ? 'Confira o link do seu pedido ou fale com a gente.' : state.message}</p>
        {!state.notFound && (
          <button
            type="button"
            onClick={() => setAttempt((value) => value + 1)}
            className="inline-flex items-center gap-2 rounded-full border border-gold px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" /> Tentar novamente
          </button>
        )}
        <a href={whatsappLink('Olá! Gostaria de saber sobre o meu pedido.')} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-gold-dark underline">
          Falar no WhatsApp
        </a>
      </div>
    );
  }

  const { order } = state;
  const stepIndex = STEPS.indexOf(order.status);
  const flow = paymentFlow(order);
  // Without a gateway the store reviews the order and arranges the payment: never offer a payment link then
  const manualPayment = flow === 'manual' || paymentIssue === 'not_available';
  const waitingPayment = order.status === 'pending_payment' && (order.payment === null || order.payment.status === 'pending' || order.payment.status === 'failed');
  const underReview = order.status === 'pending_payment' && flow === 'manual';

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:py-14">
      {order.isTest && (
        <p role="status" className="mb-6 rounded-xl bg-amber-100 px-4 py-3 text-sm text-amber-900">
          Pedido de teste: nenhum pagamento real foi cobrado.
        </p>
      )}

      {justPlaced && (
        <div className="mb-8 rounded-2xl border border-gold/40 bg-white/80 p-6 text-center">
          <CheckCircle2 className="mx-auto h-8 w-8 text-gold" aria-hidden="true" />
          <p className="mt-3 font-display text-3xl text-ink">{manualPayment ? 'Pedido em verificação' : 'Pedido recebido!'}</p>
          <p className="mt-2 text-sm text-ink-soft">
            {manualPayment
              ? 'Recebemos o seu pedido. A loja vai conferir e entrar em contato pelo WhatsApp ou e-mail para combinar o pagamento.'
              : paymentIssue === 'gateway_error'
                ? 'O pagamento online está instável agora. Tente pagar novamente abaixo em alguns instantes.'
                : 'Guarde o link desta página para acompanhar seu pedido.'}
          </p>
        </div>
      )}

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.35em] text-gold">Pedido</p>
          <h1 className="mt-2 font-display text-4xl text-ink sm:text-5xl">#{order.reference}</h1>
          <p className="mt-1 text-sm text-ink-soft">Feito em {formatDate(order.createdAt)}</p>
        </div>
        <button
          type="button"
          onClick={refresh}
          className="inline-flex h-10 items-center gap-2 rounded-full border border-sand px-4 text-xs font-semibold uppercase tracking-[0.15em] text-ink-soft hover:border-gold hover:text-gold-dark"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> Atualizar
        </button>
      </div>

      <section aria-label="Situação do pedido" className="mt-8 rounded-2xl border border-sand bg-white/80 p-5 sm:p-6">
        <p className="text-lg font-semibold text-ink" aria-live="polite">
          {orderStatusLabel(order.status, flow)}
        </p>
        {order.status !== 'cancelled' && stepIndex >= 0 && (
          <ol className="mt-5 grid grid-cols-4 gap-2" aria-label="Etapas">
            {STEPS.map((step, index) => (
              <li key={step} className="flex flex-col gap-2">
                <span className={`h-1.5 rounded-full ${index <= stepIndex ? 'bg-gold-gradient' : 'bg-sand'}`} />
                <span className={`text-[10px] uppercase tracking-[0.12em] sm:text-[11px] ${index <= stepIndex ? 'text-gold-dark' : 'text-ink-soft/70'}`}>
                  {orderStatusLabel(step, flow)}
                  {index <= stepIndex && <span className="sr-only"> (concluído)</span>}
                </span>
              </li>
            ))}
          </ol>
        )}

        {order.payment && (
          <p className="mt-5 text-sm text-ink-soft">
            Pagamento: <strong className="text-ink">{PAYMENT_STATUS[order.payment.status] ?? order.payment.status}</strong>
          </p>
        )}
        {order.refund && (
          <p className="mt-2 text-sm text-ink-soft">
            {order.refund.refundedCents > 0 && <>{formatBRL(order.refund.refundedCents)} reembolsado. </>}
            {order.refund.pendingCents > 0 && <>{formatBRL(order.refund.pendingCents)} em processamento de reembolso.</>}
          </p>
        )}

        {underReview && (
          <p className="mt-5 rounded-xl bg-marble px-4 py-3 text-sm text-ink-soft">
            A loja vai conferir o pedido e entrar em contato para combinar o pagamento.
          </p>
        )}

        {waitingPayment && !manualPayment && (
          <div className="mt-5">
            <button
              type="button"
              onClick={() => pay(order.payment?.checkoutUrl ?? null)}
              disabled={paying}
              className="bg-gold-gradient inline-flex h-12 w-full items-center justify-center rounded-full text-xs font-semibold uppercase tracking-[0.25em] text-white disabled:opacity-60 sm:w-auto sm:px-10"
            >
              {paying ? 'Gerando link…' : `Pagar ${formatBRL(order.totalCents)}`}
            </button>
            {payError && (
              <p role="alert" className="mt-2 text-sm text-red-700">
                {payError}
              </p>
            )}
          </div>
        )}
      </section>

      {order.shipments.length > 0 && (
        <section aria-labelledby="envios-title" className="mt-8">
          <h2 id="envios-title" className="font-display text-3xl text-ink">
            {order.shipments.length === 1 ? 'Envio' : `Envios (${order.shipments.length})`}
          </h2>
          <ul className="mt-4 space-y-4">
            {order.shipments.map((shipment, index) => (
              <ShipmentCard key={index} shipment={shipment} index={index} total={order.shipments.length} />
            ))}
          </ul>
        </section>
      )}

      {reviewForm && (reviewForm.canReview || reviewForm.review) && (
        <section aria-labelledby="avaliacao-title" className="mt-8 rounded-2xl border border-sand bg-white/80 p-5 sm:p-6">
          <h2 id="avaliacao-title" className="mb-4 font-display text-3xl text-ink">
            Avaliação
          </h2>
          <ReviewForm key={reviewForm.review?.updatedAt ?? 'new'} form={reviewForm} save={(input) => rateOrder(token, input)} />
        </section>
      )}

      <section aria-labelledby="itens-pedido" className="mt-8 rounded-2xl border border-sand bg-white/80 p-5 sm:p-6">
        <h2 id="itens-pedido" className="font-display text-3xl text-ink">
          Itens
        </h2>
        <ul className="mt-4 divide-y divide-sand">
          {order.items.map((item, index) => (
            <li key={index} className="flex justify-between gap-4 py-3 text-sm">
              <span className="text-ink">
                {item.quantity}× {item.description}
              </span>
              <span className="whitespace-nowrap font-semibold">{formatBRL(item.unitPriceCents * item.quantity)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex justify-between border-t border-sand pt-4">
          <span className="text-xs font-semibold uppercase tracking-[0.25em]">Total</span>
          <span className="text-xl font-semibold text-gold-dark">{formatBRL(order.totalCents)}</span>
        </div>
      </section>

      {order.shippingAddress ? (
        <section aria-labelledby="entrega-title" className="mt-8 rounded-2xl border border-sand bg-white/80 p-5 text-sm sm:p-6">
          <h2 id="entrega-title" className="font-display text-2xl text-ink">
            Entrega
          </h2>
          <address className="mt-3 not-italic leading-relaxed text-ink-soft">
            {order.shippingAddress.recipientName}
            <br />
            {order.shippingAddress.street}, {order.shippingAddress.number}
            {order.shippingAddress.complement ? ` – ${order.shippingAddress.complement}` : ''}
            <br />
            {order.shippingAddress.neighborhood} · {order.shippingAddress.city}/{order.shippingAddress.state}
            <br />
            CEP {order.shippingAddress.postalCode}
          </address>
        </section>
      ) : (
        <p className="mt-8 rounded-2xl bg-marble px-5 py-4 text-sm text-ink-soft">Retirada na loja.</p>
      )}

      <Ornament className="mt-12" />
      <p className="mt-6 text-center text-sm text-ink-soft">
        Dúvidas?{' '}
        <a
          href={whatsappLink(`Olá! Gostaria de saber sobre o pedido #${order.reference}.`)}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-gold-dark underline underline-offset-4"
        >
          Fale com a gente no WhatsApp
        </a>
      </p>
    </div>
  );
}

function ShipmentCard({ shipment, index, total }: { shipment: Shipment; index: number; total: number }) {
  const events = shipment.events ?? [];
  return (
    <li className="rounded-2xl border border-sand bg-white/80 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="inline-flex items-center gap-2 font-semibold text-ink">
          <Package className="h-4 w-4 text-gold" aria-hidden="true" />
          {total > 1 ? `Pacote ${index + 1}` : 'Pacote'} · {SHIPMENT_STATUS[shipment.status] ?? shipment.status}
        </p>
        {shipment.estimatedDeliveryDate && (
          <p className="text-xs text-ink-soft">Previsão: {formatDate(shipment.estimatedDeliveryDate)}</p>
        )}
      </div>

      {(shipment.carrier || shipment.trackingCode) && (
        <p className="mt-3 text-sm text-ink-soft">
          {shipment.carrier && <>{shipment.carrier} </>}
          {shipment.trackingCode && (
            <>
              · código <strong className="font-mono text-ink">{shipment.trackingCode}</strong>
            </>
          )}
        </p>
      )}
      {isSafeRedirect(shipment.trackingUrl) && (
        <a
          href={shipment.trackingUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-gold-dark underline underline-offset-4"
        >
          Rastrear na transportadora <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      )}

      {shipment.items.length > 0 && (
        <ul className="mt-3 text-sm text-ink-soft">
          {shipment.items.map((item, itemIndex) => (
            <li key={itemIndex}>
              {item.quantity}× {item.description}
            </li>
          ))}
        </ul>
      )}

      {events.length > 0 && (
        <ol className="mt-4 space-y-3 border-l border-gold/40 pl-4">
          {events.map((event, eventIndex) => (
            <li key={eventIndex} className="relative text-sm">
              <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-gold" aria-hidden="true" />
              <p className="text-ink">{event.description}</p>
              <p className="text-xs text-ink-soft">
                {formatDate(event.occurredAt)}
                {event.location ? ` · ${event.location}` : ''}
              </p>
            </li>
          ))}
        </ol>
      )}
    </li>
  );
}
