# ADR 0004: Decoupled Lead Capture Pipeline with Plug-and-Play Resend Adapter

- **Status:** Accepted
- **Date:** 2026-12-28

## Context

The business needs reliable lead capture (free in-home estimates, sample selections, and optional project photos) without incurring recurring CRM subscriptions (Jobber USD 29-199/mo) or blocking frontend development while email DNS and Resend credentials are provisioned. Large 4K 60-second iPhone video uploads (60-400 MB) exceed Worker payload and isolate memory limits.

## Decision

Implement a lightweight Astro Action (`src/actions/index.ts`) validated with Zod 4 and Cloudflare Turnstile, routing delivery through a clean `LeadEmailProvider` interface (`src/lib/email.ts`) with a `console` dev mode and a drop-in **Resend** adapter (`EMAIL_MODE=resend` + `RESEND_API_KEY`). Offer a 1-tap `sms:+12363383694` action for customers who prefer sending phone videos directly over SMS/iMessage rather than building an S3 Multipart video pipeline in Phase 1.

## Consequences

- **Positive:** Zero external vendor lock-in or paid SaaS fees at launch, full end-to-end testability in CI without live API keys, and CASL-compliant strictly transactional handling.
- **Trade-offs:** Video uploads through the web form itself are deferred until real analytics justify an R2 Multipart / Stream pipeline.
