# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.11.0] - 2026-12-14

Needs API 0.7.0.

### Added

- **Order review.** After delivery the buyer rates the order from 1 to 5 stars with an optional comment, on the order page (`/pedido/<token>`) or on the page the review request links to (`/avaliar/<code>`, not indexed). The buyer can change the review later. The review is private: only the store owner sees it in the dashboard.

## [0.10.0] - 2026-12-14

Needs API 0.6.0 for the banners to come from the dashboard; older APIs keep the fallback below.

### Changed

- **The home banners now come from the Ponteguai dashboard** (store › Aparência › Banners da página inicial): the owner uploads the pictures, writes the texts, picks what a click does (nothing, a page of this site or an external address such as WhatsApp) and can switch a banner off or schedule when it starts and ends. The store reads them with the store profile (`banners`, only the ones showing now, in order), cached for 5 minutes. A banner with a link and no button label is a link as a whole; a banner with no link is a plain picture.
- The list in `src/lib/banners.ts` and the pictures in `public/banners` are only the **fallback**: used while the API does not send the field (versions before 0.6.0) or cannot be reached. Once the API sends it, even an empty list wins, so the owner decides.

## [0.9.0] - 2026-12-14

### Added

- **Banners in the home carousel**, shown before the highlighted products (the carousel holds at most 6 slides, so
  the number of product slides shrinks as banners are added, never below 2; products left out move to "Em destaque").
  They live in the repository: pictures in `public/banners` (a desktop file of about 1920 px and a mobile one of
  900 x 1125) and the list in `src/lib/banners.ts`. A banner is either a picture with text and a button drawn by the
  page (`title`, `text`, `ctaLabel`, `tone`, `position`), or a picture that already carries its text (no `title`): the
  whole slide is the link and `alt` names it. External links (WhatsApp, Instagram) open in a new tab.
- Three placeholder banners with free-licence photos (Unsplash); replace them with the store's own campaign art.

### Changed

- The carousel is now labelled "Destaques da loja" instead of "Perfumes em destaque".

## [0.8.0] - 2026-12-14

### Changed

- **Home redesigned to create desire** (the identity stays gold and ivory, with Cormorant and Montserrat): the page now
  opens with a full-width **carousel of highlighted products** (big photo, brand, name, price and "Comprar agora"),
  built from the store's first products with a photo (the API lists them in the order the owner chose in the
  dashboard); without products it falls back to the previous text hero. Native scroll-snap (swipe and keyboard work),
  previous/next buttons, dots and a pause button; autoplay stops on hover, focus, a hidden tab and for people who
  prefer reduced motion.
- **"Em destaque" row** with the next products in the owner's order, as scrollable cards with quick add; the home search
  card is replaced by a **wholesale banner** with a WhatsApp button (the search moved to the header).
- **Announcement bar** above the header with short store messages (shipping to all of Brazil, years of tradition,
  wholesale on WhatsApp): rotates, pauses on hover/focus or with its button, and shows every message at once with
  reduced motion.
- **Product card** swaps to the product's second photo on hover.
- **Header**: a search field (from 1536 px) or a search icon (below that), the logo no longer wraps, and the links
  are tiered by width so the cart is never pushed off-screen (Marcas and Perfumes from `md`, Meu pedido from `md`,
  Contato from `xl`, A Casa from `2xl`).

### Fixed

- A hidden screen-reader label inside the scrolling rows no longer widens the page horizontally.

## [0.7.1] - 2026-12-14

### Removed

- **Physical store address**: the store has no physical address for now, so it is gone from the site. The footer's
  "Loja física" column (Galeria Jebai Center, Ciudad del Este, Paraguai) becomes "Entrega" with only "Enviamos para
  todo o Brasil", and the "A Casa" text no longer invites people to visit the store. `BRAND.address`, `BRAND.city`,
  `BRAND.region` and `BRAND.country` are removed from `src/lib/brand.ts`. The checkout still offers "Retirar na loja".

## [0.7.0] - 2026-12-11

### Changed

- **Orders without online payment**: when the Ponteguai API says the store has no payment gateway
  (`onlinePayments: false`, API 0.3.0), the checkout button reads "Fazer pedido · R$ …" (no lock icon, no payment
  redirect), the confirmation says "Pedido em verificação" and the order page shows the status "Em verificação" with
  "a loja vai entrar em contato para combinar o pagamento", without a "Pagar" button. With a gateway the "Pagar" flow is
  unchanged; while the store profile is loading the button reads "Finalizar pedido"; older APIs keep the online flow.
- **Brands carousel keeps every curated brand**: the home carousel shows the 21 curated brands in their order and
  typography even before they have products (the catalog spelling and count are used when they do), then the other
  catalog brands; the /marcas grid still lists only brands with products. Catalog-only brands get one of eight
  curated-style typographies, always the same for a given name, instead of a single default style.

## [0.6.0] - 2026-12-11

### Added

- **CEP autocomplete at checkout**: when the CEP reaches 8 digits the address is looked up in the Ponteguai API
  (`GET /v1/public/postal-codes/{cep}`) and street, neighborhood, city and state are filled; the focus moves to
  "Número". Fields the buyer typed are never overwritten; values filled from a previous CEP are replaced (or cleared
  when the new CEP does not know them, e.g. city-wide CEPs). Status for screen readers ("Buscando CEP…", "CEP não
  encontrado: preencha o endereço."); when the lookup is unavailable the form simply stays manual.

### Changed

- **Powered-by credit**: the copyright line reads "© Casa del Raro · Loja com tecnologia Ponteguai" (in place of the
  domain), with Ponteguai linking to ponteguai.com.br (followed link, `rel="noopener"`).
- **Footer**: the "Acompanhar meu pedido" link is gone (order tracking stays in the header as "Meu pedido").
- **Footer address**: the store block shows the city and department (Ciudad del Este – Alto Paraná) above the country,
  in an `<address>` element; `BRAND.city` and `BRAND.region` hold them.
- **Home highlights**: the strip below the hero keeps three items (tradition, imports, shipping to all of Brazil); the
  store address stays in the "A Casa" section and the footer.

## [0.5.0] - 2026-12-11

### Changed

- **Brands come from the API.** The home page carousel (still names set as type), `/marcas` and the sitemap are built
  on the server from `GET /facets` (revalidated every 5 minutes): curated brands that have products keep their order
  and style and use the catalog's spelling for the filter; other catalog brands follow, each with its own
  `/marcas/<slug>` page (rendered on first visit); curated brands without products are hidden. Without facets (older
  API, API unreachable) the curated list is shown as before.
- `/perfumes` has a brand selector (catalog brands with counts) that combines with the search and the tag chips and is
  kept in the URL (`?marca=`). `/marcas` cards show how many perfumes each brand has; the "Outras marcas" block is gone
  (those brands are in the grid).

## [0.4.0] - 2026-12-11

### Added

- **Brands and tags from the Ponteguai API.** Brand pages (`/marcas/<brand>`) use the API's `brand` filter: the
  brand is resolved from `GET /facets` with the owner's spelling (ignoring accents and case, or the brand that contains
  the search term, e.g. "Paco Rabanne" for Rabanne), so products whose name does not mention the brand are listed too.
  `/marcas` adds "Outras marcas" (catalog brands outside the curated list, opening `/perfumes?marca=`), `/perfumes`
  has tag filter chips (`?tag=`, kept in the URL), product cards show the brand, and the product page links its brand
  and tags.
- On an API without brand support (no `brand` field, `/facets` 404) everything falls back to the name search of 0.3.0.

## [0.3.0] - 2026-12-11

### Added

- **Pages for the catalog**, now that the store has more than 100 products: `/perfumes` (full catalog, search kept in
  the URL as `?q=`, 24 per page with "Mostrando X de Y"), `/marcas` (every brand) and `/marcas/<brand>` (statically
  generated, with its own title and description; unknown brands are a 404). `sitemap.xml` lists them.
- Mobile section bar (Marcas · Perfumes · Pedido) under the header.

### Changed

- The home page no longer lists products: the brands carousel links to the brand pages (plus "Ver todas as marcas"), and
  a search band sends the buyer to `/perfumes?q=` (a plain GET form, works without JavaScript). Header, product, cart
  and 404 links point to `/perfumes`.
- Product links are no longer prefetched, so a catalog page does not make dozens of server-side API reads.

## [0.2.0] - 2026-12-11

### Added

- **Brands carousel** on the landing page ("As grandes casas da perfumaria"): 21 houses the store carries (Chanel, Dior,
  Xerjoff, Creed, Nishane, Louis Vuitton, Sospiro, Maison Francis Kurkdjian, Yves Saint Laurent, Giorgio Armani, Carolina
  Herrera, Rabanne, Jean Paul Gaultier, Prada, Valentino, Versace, Lancôme, Mugler, Victoria’s Secret, Lattafa, Al
  Wataniah), set as type (no third-party logos), in an infinite marquee that pauses on hover/focus and becomes a
  swipeable row for reduced motion. Each card opens the catalog filtered by that brand (`/?marca=<brand>#perfumes`);
  "Marcas" in the header menu.

## [0.1.0] - 2026-12-11

### Added

- **Store for Casa del Raro** (`casadelraro.com.br`), styled after the `@casadelraro` Instagram profile: marble ivory, gold
  gradients, serif monogram and the diamond ornament.
- **Ponteguai public API integration** (store `casadelraro`): catalog with search and pagination (`X-Total-Count`), product
  pages with server-side metadata and JSON-LD, a cart priced by the API (`quote`), checkout with delivery address or store
  pickup and an `Idempotency-Key`, payment redirect, and order tracking with shipments, carrier links, events and refunds.
- Store test mode notice, removal of products that are no longer available, `robots.txt` and `sitemap.xml`.
- CI (typecheck, lint, test, build), CodeQL, Dependabot and release automation (`release-pr.yml`, `release.yml`,
  `scripts/check-release.mjs`).
