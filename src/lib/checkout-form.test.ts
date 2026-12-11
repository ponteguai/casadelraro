import { describe, expect, it } from 'vitest';
import { applyPostalCodeAddress, EMPTY_FORM, fieldFromApiMessage, normalizePhone, toCheckoutInput, validateCheckout } from './checkout-form';
import { addToCart, isSafeRedirect, MAX_QUANTITY, parseCart } from './storefront';

const shippingForm = {
  ...EMPTY_FORM,
  name: ' Maria Souza ',
  phone: '(45) 99999-0000',
  recipientName: 'João',
  postalCode: '85851000',
  street: 'Av. Brasil',
  number: '100',
  neighborhood: 'Centro',
  city: 'Foz do Iguaçu',
  state: 'pr',
};

describe('checkout form', () => {
  it('requires a name and at least one contact', () => {
    const errors = validateCheckout({ ...EMPTY_FORM, delivery: 'pickup' });
    expect(Object.keys(errors).sort()).toEqual(['name', 'phone']);
  });

  it('validates the shipping address only when shipping', () => {
    expect(validateCheckout({ ...EMPTY_FORM, name: 'Ana', email: 'ana@example.com', delivery: 'pickup' })).toEqual({});
    const errors = validateCheckout({ ...shippingForm, postalCode: '8585', state: 'XX' });
    expect(errors.postalCode).toBeDefined();
    expect(errors.state).toBeDefined();
  });

  it('adds +55 to Brazilian numbers and keeps explicit country codes', () => {
    expect(normalizePhone('(45) 99999-0000')).toBe('+5545999990000');
    expect(normalizePhone('+595 992 648 109')).toBe('+595992648109');
    expect(normalizePhone('  ')).toBe('');
  });

  it('builds the API payload: trimmed, formatted CEP, upper-case UF, no address for pickup', () => {
    const items = [{ productId: 'p1', quantity: 2 }];
    expect(toCheckoutInput(shippingForm, items)).toEqual({
      items,
      customer: { name: 'Maria Souza', phone: '+5545999990000' },
      shippingAddress: {
        recipientName: 'João',
        postalCode: '85851-000',
        street: 'Av. Brasil',
        number: '100',
        neighborhood: 'Centro',
        city: 'Foz do Iguaçu',
        state: 'PR',
      },
    });
    expect(toCheckoutInput({ ...shippingForm, delivery: 'pickup' }, items).shippingAddress).toBeUndefined();
  });

  it('maps API validation messages to the matching input', () => {
    expect(fieldFromApiMessage('shippingAddress.postalCode must be a valid CEP')).toBe('postalCode');
    expect(fieldFromApiMessage('customer.email is invalid')).toBe('email');
    expect(fieldFromApiMessage('product not available')).toBeNull();
  });
});

describe('applyPostalCodeAddress', () => {
  const address = { street: 'Avenida Brasil', neighborhood: 'Centro', city: 'Foz do Iguaçu', state: 'pr' };

  it('fills street, neighborhood, city and state', () => {
    const { form, filled } = applyPostalCodeAddress(EMPTY_FORM, address, new Set());
    expect([form.street, form.neighborhood, form.city, form.state]).toEqual(['Avenida Brasil', 'Centro', 'Foz do Iguaçu', 'PR']);
    expect(filled).toEqual(['street', 'neighborhood', 'city', 'state']);
  });

  it('never overwrites what the buyer typed, and clears what a previous CEP filled but this one does not know', () => {
    const typed = { ...EMPTY_FORM, street: 'Rua que eu digitei', neighborhood: 'Do CEP anterior' };
    const { form, filled } = applyPostalCodeAddress(typed, { ...address, neighborhood: null }, new Set(['street'] as const));
    expect(form.street).toBe('Rua que eu digitei');
    expect(form.neighborhood).toBe('');
    expect(filled).toEqual(['neighborhood', 'city', 'state']);
  });

  it('ignores a state that is not a UF', () => {
    expect(applyPostalCodeAddress(EMPTY_FORM, { ...address, state: 'XX' }, new Set()).form.state).toBe('');
  });
});

describe('cart storage', () => {
  it('drops malformed lines, merges duplicates and caps quantities', () => {
    const raw = JSON.stringify([
      { productId: 'a', quantity: 2 },
      { productId: 'a', quantity: 3 },
      { productId: 'b', quantity: 0 },
      { productId: 'c', quantity: 1.5 },
      { productId: 'd', quantity: MAX_QUANTITY + 5 },
      'junk',
    ]);
    expect(parseCart(raw)).toEqual([
      { productId: 'a', quantity: 5 },
      { productId: 'd', quantity: MAX_QUANTITY },
    ]);
    expect(parseCart('{not json')).toEqual([]);
  });

  it('caps quantities when adding', () => {
    expect(addToCart([{ productId: 'a', quantity: MAX_QUANTITY - 1 }], 'a', 5)).toEqual([{ productId: 'a', quantity: MAX_QUANTITY }]);
  });
});

describe('isSafeRedirect', () => {
  it('only follows https (or local http) links', () => {
    expect(isSafeRedirect('https://checkout.stripe.com/pay/cs_test')).toBe(true);
    expect(isSafeRedirect('http://localhost:3000/pay')).toBe(true);
    expect(isSafeRedirect('javascript:alert(1)')).toBe(false);
    expect(isSafeRedirect('http://evil.example.com')).toBe(false);
    expect(isSafeRedirect(null)).toBe(false);
  });
});
