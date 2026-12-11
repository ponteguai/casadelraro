# Security policy

## Reporting a vulnerability

Please **do not open a public issue** for security problems. Report them privately to the Ponteguai maintainers
(github@ponteguai.com.br) with what you found and where, steps to reproduce and the expected impact.

You will get an acknowledgement within **3 business days**. Only the latest release on `main` receives fixes.

## Design notes

- **Buyer actions go from the browser to the Ponteguai API**; this site holds no credentials and no secret.
- **Prices are computed by the API.** The browser sends product ids and quantities only.
- **Order tokens are bearer secrets.** Order pages are `noindex` and `no-referrer`, the site sends
  `Referrer-Policy: same-origin`, and tokens are never logged or sent to third parties.
- **Catalog text is untrusted** (written by the store owner): rendered as text, JSON-LD is escaped.
- **Redirects** to payment and carrier pages only follow `https` URLs (`isSafeRedirect`).
- Pages deny framing (`X-Frame-Options: DENY`) and send `nosniff` and a restrictive `Permissions-Policy`.

Vulnerabilities in the Ponteguai API itself belong to that project.

## Handling secrets

No secret belongs in this repository. Configuration is `NEXT_PUBLIC_*` environment variables only (`.env.example`), none
of them secret. Do not commit `.env*` files.
