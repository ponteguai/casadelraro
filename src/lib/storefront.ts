// Typed client for the store's public Ponteguai API, based on the snippet served by mcp.ponteguai.com.br
// (get_client_snippet), with the order fields documented in the integration guide (refund, tracking URL, events).
// Money is always an integer in centavos of BRL. Prices are computed by the server.

export const API_BASE_URL = (process.env.NEXT_PUBLIC_PONTEGUAI_API_URL ?? 'https://api.ponteguai.com.br').replace(/\/+$/, '');
export const STORE_SLUG = process.env.NEXT_PUBLIC_STORE_SLUG ?? 'casadelraro';

export interface StoreProfile {
  slug: string;
  name: string;
  description: string | null;
  logoUrl: string | null;
  primaryColor: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  customDomain: string | null;
  redirectToSlug: string | null;
  /** The payment gateway is a sandbox: orders are test orders and nothing real is charged. */
  testMode: boolean;
  /** The store has a payment gateway. False: orders are reviewed and the store arranges the payment. Missing before API 0.3.0. */
  onlinePayments?: boolean;
  theme: unknown;
  /** Home banners showing now, in order. Missing before API 0.6.0. */
  banners?: ApiBanner[];
}

/** A home banner as the public API returns it (the owner edits them in the Ponteguai dashboard). */
export interface ApiBanner {
  id: string;
  imageUrl: string;
  mobileImageUrl: string | null;
  alt: string;
  title: string | null;
  text: string | null;
  ctaLabel: string | null;
  /** An https address, or a page of the store such as `/perfumes`; null: not clickable. */
  link: string | null;
  tone: 'dark' | 'light';
  position: 'left' | 'right';
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  description: string | null;
  /** Missing on API versions before brand/tag support. */
  brand?: string | null;
  /** Missing on API versions before brand/tag support. */
  tags?: string[];
  imageUrls: string[];
  priceCents: number;
  currency: 'BRL';
}

export interface FacetCount {
  name: string;
  productCount: number;
}

/** Brands and tags of the store's published products, most used first. */
export interface Facets {
  brands: FacetCount[];
  tags: FacetCount[];
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface QuoteLine {
  productId: string;
  name: string;
  quantity: number;
  unitPriceCents: number;
  lineTotalCents: number;
}

export interface Quote {
  lines: QuoteLine[];
  totalCents: number;
  currency: 'BRL';
}

export interface ShippingAddress {
  recipientName: string;
  /** CEP: 8 digits, hyphen allowed */
  postalCode: string;
  street: string;
  number: string;
  complement?: string | null;
  neighborhood: string;
  city: string;
  /** UF, e.g. SP */
  state: string;
}

export interface CheckoutInput {
  items: CartItem[];
  customer: { name: string; email?: string; phone?: string };
  notes?: string;
  /** Omit for pickup at the store. */
  shippingAddress?: ShippingAddress;
}

export type OrderStatus = 'pending_payment' | 'paid' | 'in_fulfillment' | 'completed' | 'cancelled';

export interface CheckoutResult {
  reference: string;
  token: string;
  status: OrderStatus;
  isTest: boolean;
  totalCents: number;
  items: { description: string; quantity: number; unitPriceCents: number }[];
  checkoutUrl: string | null;
  paymentIssue: 'not_available' | 'gateway_error' | null;
  /** Missing before API 0.3.0. False: no payment link, the store contacts the buyer. */
  onlinePayments?: boolean;
}

export type ShipmentStatus = 'pending' | 'posted' | 'in_transit' | 'delivered' | 'failed';

export interface ShipmentEvent {
  occurredAt: string;
  status: ShipmentStatus | null;
  description: string;
  location: string | null;
}

export interface Shipment {
  status: ShipmentStatus;
  carrier: string | null;
  trackingCode: string | null;
  trackingUrl?: string | null;
  estimatedDeliveryDate: string | null;
  items: { description: string; quantity: number }[];
  events?: ShipmentEvent[];
}

export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'canceled' | 'partially_refunded' | 'refunded';

export interface PublicOrder {
  reference: string;
  status: OrderStatus;
  isTest: boolean;
  totalCents: number;
  createdAt: string;
  store: { name: string; slug: string };
  shippingAddress: ShippingAddress | null;
  items: { description: string; quantity: number; unitPriceCents: number }[];
  shipments: Shipment[];
  payment: { status: PaymentStatus | string; checkoutUrl: string | null } | null;
  /** The store takes payments online now. Missing before API 0.3.0. */
  onlinePayments?: boolean;
  refund?: { status: 'pending' | 'partial' | 'full'; refundedCents: number; pendingCents: number } | null;
}

/** status 0: the request never reached the API (offline, blocked by CORS...). 429: try again in a moment. */
export class StorefrontError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = 'StorefrontError';
  }
}

interface SendInit {
  method?: string;
  body?: unknown;
  headers?: Record<string, string>;
  signal?: AbortSignal;
  /** Next.js data cache options, used only by server components. */
  next?: { revalidate?: number | false };
}

type ReadInit = Pick<SendInit, 'signal' | 'next'>;

async function send(path: string, init: SendInit = {}): Promise<{ data: unknown; response: Response }> {
  let response: Response;
  try {
    response = await fetch(API_BASE_URL + path, {
      method: init.method ?? 'GET',
      headers: {
        accept: 'application/json',
        ...(init.body !== undefined ? { 'content-type': 'application/json' } : {}),
        ...init.headers,
      },
      body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
      signal: init.signal,
      ...(init.next ? { next: init.next } : {}),
    } as RequestInit);
  } catch (error) {
    if (isAbortError(error)) throw error;
    throw new StorefrontError(0, 'network', 'Não foi possível conectar à loja. Verifique sua conexão e tente novamente.');
  }
  const data: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const error = (data as { error?: { code?: string; message?: string } } | null)?.error;
    throw new StorefrontError(response.status, error?.code ?? 'http_error', error?.message ?? friendlyHttpMessage(response.status));
  }
  return { data, response };
}

export function isAbortError(error: unknown): boolean {
  return typeof error === 'object' && error !== null && (error as { name?: unknown }).name === 'AbortError';
}

function friendlyHttpMessage(status: number): string {
  if (status === 404) return 'Não encontrado.';
  if (status === 429) return 'Muitas tentativas. Aguarde um instante e tente novamente.';
  if (status >= 500) return 'A loja está indisponível no momento. Tente novamente em instantes.';
  return 'Algo deu errado. Tente novamente.';
}

/** A message that is safe and useful to show to the buyer. */
export function errorMessage(error: unknown): string {
  if (error instanceof StorefrontError) {
    if (error.status === 429) return friendlyHttpMessage(429);
    return error.message;
  }
  return 'Algo deu errado. Tente novamente.';
}

async function request<T>(path: string, init: SendInit = {}): Promise<T> {
  return (await send(path, init)).data as T;
}

const storePath = '/v1/public/stores/' + encodeURIComponent(STORE_SLUG);

export function getStore(init: ReadInit = {}): Promise<StoreProfile> {
  return request<StoreProfile>(storePath, init);
}

export interface ListOptions {
  /** Matches name or brand. */
  q?: string;
  /** Whole brand name, case-insensitive. */
  brand?: string;
  /** Every tag must match. */
  tags?: string[];
  limit?: number;
  offset?: number;
}

function productsUrl(options: ListOptions): string {
  const params = new URLSearchParams();
  if (options.q) params.set('q', options.q);
  if (options.brand) params.set('brand', options.brand);
  for (const tag of options.tags ?? []) params.append('tag', tag);
  if (options.limit !== undefined) params.set('limit', String(options.limit));
  if (options.offset !== undefined) params.set('offset', String(options.offset));
  const query = params.toString();
  return storePath + '/products' + (query ? '?' + query : '');
}

export interface ProductPage {
  items: Product[];
  /** The X-Total-Count header; null when it is not available. */
  total: number | null;
}

/**
 * True when the API knows about brands and tags. Older versions ignore `brand`/`tag` and would return every product,
 * so callers fall back to a name search when this is false.
 */
export function supportsBrandFilters(page: ProductPage): boolean {
  const first = page.items[0];
  return first === undefined || 'brand' in first;
}

export async function listProductsPage(options: ListOptions = {}, init: ReadInit = {}): Promise<ProductPage> {
  const { data, response } = await send(productsUrl(options), init);
  const header = response.headers.get('X-Total-Count');
  return {
    items: Array.isArray(data) ? (data as Product[]) : [],
    total: header !== null && /^[0-9]{1,15}$/.test(header) ? Number(header) : null,
  };
}

/** Brands and tags in use; null when the API does not offer them yet (404). */
export async function getFacets(init: ReadInit = {}): Promise<Facets | null> {
  try {
    const data = await request<Facets>(storePath + '/facets', init);
    return { brands: Array.isArray(data?.brands) ? data.brands : [], tags: Array.isArray(data?.tags) ? data.tags : [] };
  } catch (error) {
    if (error instanceof StorefrontError && error.status === 404) return null;
    throw error;
  }
}

export function getProduct(productId: string, init: ReadInit = {}): Promise<Product> {
  return request<Product>(storePath + '/products/' + encodeURIComponent(productId), init);
}

export function quoteCart(items: CartItem[], signal?: AbortSignal): Promise<Quote> {
  return request<Quote>(storePath + '/quote', { method: 'POST', body: { items }, signal });
}

/** One key per checkout attempt; reuse it when retrying the same attempt. */
export function newIdempotencyKey(): string {
  return crypto.randomUUID();
}

export function checkout(input: CheckoutInput, idempotencyKey: string): Promise<CheckoutResult> {
  return request<CheckoutResult>(storePath + '/checkout', {
    method: 'POST',
    body: input,
    headers: { 'Idempotency-Key': idempotencyKey },
  });
}

export function getOrder(token: string, signal?: AbortSignal): Promise<PublicOrder> {
  return request<PublicOrder>('/v1/public/orders/' + encodeURIComponent(token), { signal });
}

export function createPaymentLink(token: string): Promise<{ checkoutUrl: string | null }> {
  return request<{ checkoutUrl: string | null }>('/v1/public/orders/' + encodeURIComponent(token) + '/payment-link', {
    method: 'POST',
    body: {},
  });
}

/** Who the buyer rates and what they already said. `canReview` is false until something was delivered. Needs API 0.6.0 or later. */
export interface ReviewForm {
  store: { name: string; slug: string };
  reference: string;
  canReview: boolean;
  review: { rating: number; comment: string | null; updatedAt: string } | null;
}

export interface ReviewInput {
  /** Stars, a whole number from 1 to 5. */
  rating: number;
  comment: string | null;
}

/** From the tracking token. 404 on an API that does not have reviews yet. */
export function getOrderReview(token: string, signal?: AbortSignal): Promise<ReviewForm> {
  return request<ReviewForm>('/v1/public/orders/' + encodeURIComponent(token) + '/review', { signal });
}

/** Rates the order (or replaces the earlier review). 422: not delivered yet. */
export function rateOrder(token: string, input: ReviewInput): Promise<ReviewForm> {
  return request<ReviewForm>('/v1/public/orders/' + encodeURIComponent(token) + '/review', { method: 'POST', body: input });
}

/** The same, from the code of the review link the store sends after delivery (`/avaliar/<code>`). */
export function getReviewByCode(code: string, signal?: AbortSignal): Promise<ReviewForm> {
  return request<ReviewForm>('/v1/public/reviews/' + encodeURIComponent(code), { signal });
}

export function rateByCode(code: string, input: ReviewInput): Promise<ReviewForm> {
  return request<ReviewForm>('/v1/public/reviews/' + encodeURIComponent(code), { method: 'POST', body: input });
}

/** Buyer-facing text for a failed rating. */
export function reviewErrorMessage(error: unknown): string {
  if (error instanceof StorefrontError) {
    if (error.status === 422) return 'Você poderá avaliar o pedido depois que ele for entregue.';
    if (error.status === 400) return 'Escolha de 1 a 5 estrelas. O comentário pode ter até 1000 caracteres.';
  }
  return errorMessage(error);
}

/** What a CEP tells about an address (the buyer still types the number). */
export interface PostalCodeAddress {
  postalCode: string;
  street: string | null;
  neighborhood: string | null;
  city: string;
  state: string;
}

/**
 * Address of a CEP to prefill the form; null when the CEP does not exist (or the API predates the lookup).
 * Throws StorefrontError when the lookup is unavailable: the form simply stays manual.
 */
export async function lookupPostalCode(postalCode: string, signal?: AbortSignal): Promise<PostalCodeAddress | null> {
  try {
    return await request<PostalCodeAddress>('/v1/public/postal-codes/' + encodeURIComponent(postalCode.replace(/\D/g, '')), { signal });
  } catch (error) {
    if (error instanceof StorefrontError && error.status === 404) return null;
    throw error;
  }
}

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export function formatBRL(cents: number): string {
  return brl.format(cents / 100);
}

/** Only https (or localhost http) payment links are followed, so a bad value can never run script in the page. */
export function isSafeRedirect(url: string | null | undefined): url is string {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || (parsed.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(parsed.hostname));
  } catch {
    return false;
  }
}

// ---- cart and order token kept in the browser

export const CART_STORAGE_KEY = 'cart:' + STORE_SLUG;
const ORDER_KEY = 'order-token:' + STORE_SLUG;
export const MAX_CART_LINES = 50;
export const MAX_QUANTITY = 1000;

function readStorage(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string | null): void {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // private mode or storage full: the cart just will not persist
  }
}

export function parseCart(raw: string | null): CartItem[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw ?? '[]');
  } catch {
    return [];
  }
  if (!Array.isArray(parsed)) return [];
  const merged = new Map<string, number>();
  for (const line of parsed as { productId?: unknown; quantity?: unknown }[]) {
    if (typeof line?.productId !== 'string' || line.productId === '') continue;
    if (typeof line.quantity !== 'number' || !Number.isInteger(line.quantity) || line.quantity <= 0) continue;
    merged.set(line.productId, Math.min((merged.get(line.productId) ?? 0) + line.quantity, MAX_QUANTITY));
  }
  return [...merged].slice(0, MAX_CART_LINES).map(([productId, quantity]) => ({ productId, quantity }));
}

export function loadCart(): CartItem[] {
  return parseCart(readStorage(CART_STORAGE_KEY));
}

export function saveCart(items: CartItem[]): void {
  writeStorage(CART_STORAGE_KEY, items.length > 0 ? JSON.stringify(items) : null);
}

export function addToCart(items: CartItem[], productId: string, quantity = 1): CartItem[] {
  const existing = items.find((line) => line.productId === productId);
  if (!existing) {
    if (items.length >= MAX_CART_LINES) return items;
    return [...items, { productId, quantity: Math.min(quantity, MAX_QUANTITY) }];
  }
  return items.map((line) =>
    line.productId === productId ? { ...line, quantity: Math.min(line.quantity + quantity, MAX_QUANTITY) } : line,
  );
}

/** A quantity of 0 (or less) removes the line. */
export function setQuantity(items: CartItem[], productId: string, quantity: number): CartItem[] {
  if (quantity <= 0) return items.filter((line) => line.productId !== productId);
  return items.map((line) => (line.productId === productId ? { ...line, quantity: Math.min(quantity, MAX_QUANTITY) } : line));
}

export function rememberOrderToken(token: string): void {
  writeStorage(ORDER_KEY, token);
}

export function recallOrderToken(): string | null {
  return readStorage(ORDER_KEY);
}
