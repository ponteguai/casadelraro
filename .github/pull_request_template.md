## What and why

<!-- What changes, and the reason. Link the issue or ticket. -->

## Type of change

- [ ] Fix
- [ ] Feature
- [ ] Refactor / chore
- [ ] Docs
- [ ] Security

## Checklist

- [ ] `pnpm typecheck`, `pnpm lint`, `pnpm test` and `pnpm build` pass locally
- [ ] New behavior has tests
- [ ] `CHANGELOG.md` and the `package.json` version updated for user-visible changes (`node scripts/check-release.mjs` passes)
- [ ] README / `.env.example` updated if an environment variable, route or deployment step changed
- [ ] UI text is pt-BR, accessible (labels, focus, contrast) and works on mobile
- [ ] No secrets, tokens or personal data added to code, tests or logs

## Integration and security

- [ ] Buyer actions (quote, checkout, order, payment link) still call the Ponteguai API from the browser, not through this server
- [ ] Prices still come from the API (`quote`), never computed or sent by the browser
- [ ] Catalog text is rendered as text, never as HTML
- [ ] Order tokens are not logged, sent to analytics or placed in third-party URLs
- [ ] Security headers (`next.config.ts`) unchanged, or the change is explained here

## Screenshots / notes for the reviewer

<!-- Optional: before/after (desktop and mobile), preview URL, anything risky. -->
