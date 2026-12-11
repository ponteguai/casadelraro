import { describe, expect, it } from 'vitest';
import { checkoutButtonLabel, checkoutHint, orderStatusLabel, paymentFlow } from './payment-flow';

describe('paymentFlow', () => {
  it('is manual only when the API says the store has no payment gateway', () => {
    expect(paymentFlow({ onlinePayments: false })).toBe('manual');
    expect(paymentFlow({ onlinePayments: true })).toBe('online');
    expect(paymentFlow({})).toBe('online');
    expect(paymentFlow(null)).toBe('unknown');
  });
});

describe('checkout labels', () => {
  it('asks to pay only when the store charges online', () => {
    expect(checkoutButtonLabel('online', 12_990)).toMatch(/^Pagar R\$\s?129,90$/);
    expect(checkoutButtonLabel('manual', 12_990)).toMatch(/^Fazer pedido · R\$\s?129,90$/);
    expect(checkoutButtonLabel('unknown', 12_990)).toMatch(/^Finalizar pedido/);
    expect(checkoutButtonLabel('manual', null)).toBe('Calculando…');
    expect(checkoutHint('manual')).toMatch(/entrar em contato para combinar o pagamento/);
    expect(checkoutHint('unknown')).toBeNull();
  });
});

describe('orderStatusLabel', () => {
  it('shows an order waiting for a manual payment as under review', () => {
    expect(orderStatusLabel('pending_payment', 'manual')).toBe('Em verificação');
    expect(orderStatusLabel('pending_payment', 'online')).toBe('Aguardando pagamento');
    expect(orderStatusLabel('paid', 'manual')).toBe('Pagamento confirmado');
  });
});
