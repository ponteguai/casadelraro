# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.2.0] - 2026-12-11

### Added

- **Brands section** on the landing page ("As grandes casas da perfumaria"): Dior, Creed, Xerjoff, Paco Rabanne, Versace and
  Giorgio Armani, the houses featured on the store's Instagram, set as type (no third-party logos). Each card opens the
  catalog filtered by that brand (`/?marca=<brand>#perfumes`); "Marcas" in the header menu.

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
