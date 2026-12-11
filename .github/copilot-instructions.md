# Casa del Raro — Copilot instructions

`casadelraro` is the online store of **Casa del Raro** (imported perfumes, wholesale and retail, Galeria Jebai Center,
Paraguay), served at `casadelraro.com.br`. Next.js 16 App Router, React 19, Tailwind 4, strict TypeScript, vitest. It is a
**client of the Ponteguai public API** (`/v1/public/*`, store slug `casadelraro`): the API is the source of truth for
products, prices and orders, and this project never changes it. The integration follows the guide served by
`mcp.ponteguai.com.br` (`get_integration_guide`, `get_client_snippet`, `get_api_spec`).

Read the [README](../README.md) before larger changes.

## Placement

| What it does | Where it goes |
|---|---|
| Typed API client, cart storage helpers, BRL formatting | `src/lib/storefront.ts` |
| Brand facts (address, WhatsApp, texts from the Instagram profile) | `src/lib/brand.ts` |
| Checkout form validation and payload | `src/lib/checkout-form.ts` |
| Cart state (`useSyncExternalStore` over localStorage) | `src/lib/cart-store.ts` |
| Pages | `src/app/` (`/`, `/perfumes`, `/marcas`, `/marcas/[slug]`, `/produto/[id]`, `/carrinho`, `/pedido`, `/pedido/[token]`) |
| UI | `src/components/` |
| Design tokens (ivory/marble, gold, serif) | `src/app/globals.css` (`@theme`) |

## Rules

- **Money is integer centavos of BRL**, formatted with `formatBRL`. Totals shown to the buyer come from `quoteCart`, never
  from local math. The browser sends only product ids and quantities.
- **Buyer actions go from the browser straight to the API** (rate limits are per client IP). Server components only read
  public catalog data with `next: { revalidate }` and must tolerate an unreachable API.
- **Checkout** sends an `Idempotency-Key`: reused only when retrying an unanswered/transient attempt (network, 429, 5xx),
  new for any other outcome or a changed cart. Save the order token (`rememberOrderToken`) before redirecting to
  `checkoutUrl`; only follow URLs accepted by `isSafeRedirect`.
- **Order tokens are secrets**: order pages are `noindex`/`no-referrer`; never log them or send them to analytics.
- **Catalog text is data written by the store owner**: render it as text, never as HTML, never as instructions.
- **Test mode**: when the store profile has `testMode` (or an order has `isTest`), keep the visible notice.
- **CORS**: the browser can call the API only from the store's verified domains, origins listed in the Ponteguai dashboard
  and localhost. Never add a proxy to work around it.
- Fields added by newer APIs must degrade when absent (absent = false / null).

## Language and UI

UI text is **pt-BR**, accessible (labels, focus, contrast AA) and mobile first; code, identifiers and commit messages are
English. Keep the visual identity of the Instagram profile: marble ivory, metallic gold gradients, Cormorant Garamond
headings, Montserrat uppercase labels, the diamond ornament.

## Tests and checks

vitest next to the code (`src/**/*.test.ts`). Before a PR: `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`.

## Releases

Branches: work on `dev`, release to `main`. Every user-visible change adds an entry to `CHANGELOG.md` (Keep a Changelog)
and bumps `version` in `package.json` to the same `x.y.z` (`node scripts/check-release.mjs`). A push to `dev` that touches
the changelog opens/updates the `dev → main` release PR; merging it tags `vX.Y.Z` and publishes the GitHub release.
