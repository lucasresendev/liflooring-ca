# ADR 0004: Decoupled Lead Capture Pipeline with Plug-and-Play Resend Adapter

- **Status:** Accepted (Updated 2026-12-28)
- **Date:** 2026-12-28

## Context

The business needs reliable lead capture for free in-person estimates and in-home sample visits without paying recurring CRM subscriptions (Jobber USD 29 to 199/mo) or blocking frontend delivery while production DNS and Resend credentials are provisioned. Furthermore, the owner prefers measuring every project on site in person for free rather than estimating prices remotely from customer-submitted photos or 4K videos (which hide subfloor flatness, slab moisture, and transition constraints).

## Decision

Implement a lightweight Astro Action (`src/actions/index.ts`) validated with Zod 4 enums and regex constraints, reading runtime secrets from `cloudflare:workers` (`env`) with fail-closed Cloudflare Turnstile verification in production, and routing delivery through a typed `LeadEmailProvider` interface (`src/lib/email.ts`) supporting `console` dev mode and a drop-in **Resend** adapter (`EMAIL_MODE=resend` + `RESEND_API_KEY`). Keep direct `tel:` and `sms:` links focused strictly on scheduling free in-home visits rather than soliciting room photos or video uploads.

## Consequences

- **Positive:** Zero external vendor lock-in or paid SaaS fees at launch, fail-closed security in production, full end-to-end testability in CI without live API keys, CASL-compliant strictly transactional handling, and 100% alignment with the owner's in-person quoting workflow.
- **Trade-offs:** Any future CRM webhook or calendar booking integration plugs cleanly behind `LeadEmailProvider` once lead volume justifies it.
