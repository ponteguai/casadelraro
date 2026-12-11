import type { CartItem, CheckoutInput } from './storefront';

export type DeliveryMode = 'shipping' | 'pickup';

export interface CheckoutForm {
  name: string;
  email: string;
  phone: string;
  notes: string;
  delivery: DeliveryMode;
  recipientName: string;
  postalCode: string;
  street: string;
  number: string;
  complement: string;
  neighborhood: string;
  city: string;
  state: string;
}

export type CheckoutField = keyof CheckoutForm;
export type FieldErrors = Partial<Record<CheckoutField, string>>;

export const EMPTY_FORM: CheckoutForm = {
  name: '',
  email: '',
  phone: '',
  notes: '',
  delivery: 'shipping',
  recipientName: '',
  postalCode: '',
  street: '',
  number: '',
  complement: '',
  neighborhood: '',
  city: '',
  state: '',
};

export const UFS = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA',
  'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO',
] as const;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const NOTES_MAX = 1000;

export function digits(value: string): string {
  return value.replace(/\D+/g, '');
}

/** Formats a CEP as 00000-000 while typing. */
export function formatCep(value: string): string {
  const d = digits(value).slice(0, 8);
  return d.length > 5 ? d.slice(0, 5) + '-' + d.slice(5) : d;
}

/** The API expects the phone with its country code; Brazilian numbers typed without it get +55. */
export function normalizePhone(value: string): string {
  const trimmed = value.trim();
  if (trimmed === '') return '';
  const d = digits(trimmed);
  if (trimmed.startsWith('+')) return '+' + d;
  if (d.length === 10 || d.length === 11) return '+55' + d;
  return '+' + d;
}

export function validateCheckout(form: CheckoutForm): FieldErrors {
  const errors: FieldErrors = {};
  const required = (field: CheckoutField, label: string) => {
    if (String(form[field]).trim() === '') errors[field] = `Informe ${label}.`;
  };

  required('name', 'seu nome');
  if (form.email.trim() === '' && form.phone.trim() === '') {
    errors.phone = 'Informe um telefone/WhatsApp ou um e-mail para contato.';
  }
  if (form.email.trim() !== '' && !EMAIL.test(form.email.trim())) errors.email = 'E-mail inválido.';
  if (form.phone.trim() !== '') {
    const length = digits(normalizePhone(form.phone)).length;
    if (length < 10 || length > 15) errors.phone = 'Telefone inválido. Inclua o DDD (ex.: +55 11 99999-0000).';
  }
  if (form.notes.length > NOTES_MAX) errors.notes = `Use no máximo ${NOTES_MAX} caracteres.`;

  if (form.delivery === 'shipping') {
    required('recipientName', 'quem vai receber');
    if (digits(form.postalCode).length !== 8) errors.postalCode = 'CEP deve ter 8 dígitos.';
    required('street', 'a rua');
    required('number', 'o número');
    required('neighborhood', 'o bairro');
    required('city', 'a cidade');
    if (!(UFS as readonly string[]).includes(form.state.trim().toUpperCase())) errors.state = 'Selecione o estado.';
  }
  return errors;
}

export function toCheckoutInput(form: CheckoutForm, items: CartItem[]): CheckoutInput {
  const email = form.email.trim();
  const phone = normalizePhone(form.phone);
  const notes = form.notes.trim();
  const input: CheckoutInput = {
    items: items.map(({ productId, quantity }) => ({ productId, quantity })),
    customer: { name: form.name.trim(), ...(email ? { email } : {}), ...(phone ? { phone } : {}) },
    ...(notes ? { notes } : {}),
  };
  if (form.delivery === 'shipping') {
    const complement = form.complement.trim();
    input.shippingAddress = {
      recipientName: form.recipientName.trim(),
      postalCode: formatCep(form.postalCode),
      street: form.street.trim(),
      number: form.number.trim(),
      ...(complement ? { complement } : {}),
      neighborhood: form.neighborhood.trim(),
      city: form.city.trim(),
      state: form.state.trim().toUpperCase(),
    };
  }
  return input;
}

/** Address fields a CEP lookup can fill. */
export const POSTAL_CODE_FIELDS = ['street', 'neighborhood', 'city', 'state'] as const;
export type PostalCodeField = (typeof POSTAL_CODE_FIELDS)[number];

/**
 * Fills the address from a CEP lookup, leaving alone what the buyer typed (`edited`). A field the lookup does not know
 * (a city-wide CEP has no street) is cleared unless the buyer typed it, so nothing from a previous CEP is left behind.
 * Returns the fields that changed.
 */
export function applyPostalCodeAddress(
  form: CheckoutForm,
  address: { street: string | null; neighborhood: string | null; city: string; state: string },
  edited: ReadonlySet<CheckoutField>,
): { form: CheckoutForm; filled: PostalCodeField[] } {
  const next = { ...form };
  const filled: PostalCodeField[] = [];
  for (const field of POSTAL_CODE_FIELDS) {
    if (edited.has(field)) continue;
    let value = (field === 'state' ? address.state.toUpperCase() : address[field]) ?? '';
    if (field === 'state' && !(UFS as readonly string[]).includes(value)) value = '';
    if (next[field] === value) continue;
    next[field] = value;
    filled.push(field);
  }
  return { form: next, filled };
}

const API_FIELDS: Record<string, CheckoutField> = {
  'customer.name': 'name',
  'customer.email': 'email',
  'customer.phone': 'phone',
  notes: 'notes',
  'shippingAddress.recipientName': 'recipientName',
  'shippingAddress.postalCode': 'postalCode',
  'shippingAddress.street': 'street',
  'shippingAddress.number': 'number',
  'shippingAddress.complement': 'complement',
  'shippingAddress.neighborhood': 'neighborhood',
  'shippingAddress.city': 'city',
  'shippingAddress.state': 'state',
};

/** API validation errors name the field (e.g. "shippingAddress.postalCode ..."): find the matching input. */
export function fieldFromApiMessage(message: string): CheckoutField | null {
  const match = Object.keys(API_FIELDS)
    .sort((a, b) => b.length - a.length)
    .find((path) => message.includes(path));
  return match ? (API_FIELDS[match] ?? null) : null;
}
