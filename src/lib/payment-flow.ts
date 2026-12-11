import { formatBRL, type OrderStatus } from './storefront';

/**
 * How the store charges: `online` (payment gateway, the buyer pays by link), `manual` (no gateway: the store reviews
 * the order and contacts the buyer to arrange the payment) or `unknown` (store profile not loaded yet).
 * APIs before 0.3.0 do not send `onlinePayments`: they always tried online payment, so a missing flag means online.
 */
export type PaymentFlow = 'online' | 'manual' | 'unknown';

export function paymentFlow(source: { onlinePayments?: boolean } | null | undefined): PaymentFlow {
  if (!source) return 'unknown';
  return source.onlinePayments === false ? 'manual' : 'online';
}

export function checkoutButtonLabel(flow: PaymentFlow, totalCents: number | null): string {
  if (totalCents === null) return 'Calculando…';
  const total = formatBRL(totalCents);
  if (flow === 'online') return `Pagar ${total}`;
  if (flow === 'manual') return `Fazer pedido · ${total}`;
  return `Finalizar pedido · ${total}`;
}

export function checkoutHint(flow: PaymentFlow): string | null {
  if (flow === 'online') return 'Você será direcionado ao ambiente seguro de pagamento.';
  if (flow === 'manual') return 'A loja vai conferir o seu pedido e entrar em contato para combinar o pagamento.';
  return null;
}

const ORDER_STATUS: Record<OrderStatus, string> = {
  pending_payment: 'Aguardando pagamento',
  paid: 'Pagamento confirmado',
  in_fulfillment: 'Em preparação',
  completed: 'Concluído',
  cancelled: 'Cancelado',
};

/** Without online payment, an order waiting for payment is being reviewed by the store. */
export function orderStatusLabel(status: OrderStatus, flow: PaymentFlow): string {
  if (status === 'pending_payment' && flow === 'manual') return 'Em verificação';
  return ORDER_STATUS[status] ?? status;
}
