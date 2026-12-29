# L&I Flooring Services Web Platform

[![CI Quality Gates](https://github.com/lucasresendev/liflooring-ca/actions/workflows/ci.yml/badge.svg)](https://github.com/lucasresendev/liflooring-ca/actions/workflows/ci.yml)

Production web platform for **L&I Flooring Services**, an in-home mobile flooring showroom and residential/commercial installation specialist serving **Kelowna, West Kelowna, Lake Country, and Peachland, BC**.

Built with **Astro 7.5.3**, **Tailwind CSS v4.3.5**, **Preact** (islands only), **Biome**, and **Cloudflare Workers Static Assets** (`cf` CLI v15). For the architectural trade-offs and AI-assisted delivery workflow behind this repository, read **[`docs/case-study.md`](docs/case-study.md)**.

---

## Verified Build and Quality Metrics

| Metric | Measured Result |
| :--- | :--- |
| **Static Routes Compiled** | **23 static routes** (Home, 7 service pages including Condo/Strata, 4 Okanagan city hubs, 18-style Samples showroom, Projects + 3 case studies, About, Contact, Privacy Policy, dynamic `robots.txt`) + edge Action Worker |
| **CSS and Client JS Footprint** | Global CSS **8.8 KB gzip**; zero framework runtime JS on commercial pages (`< 0.5 KB` inline vanilla scripts for `<dialog>` menu and scroll observer); Preact islands hydrate only via `client:visible` (**~12.3 KB gzip** on `/samples/`, **~17.8 KB gzip** on `/contact/`) |
| **Image Privacy and Compression** | Compile-time Sharp responsive `<Picture>` (**AVIF + WebP**, up to **99.5% reduction**, e.g. `2951 kB -> 13 kB` AVIF) with automatic EXIF/GPS removal (BC PIPA) |
| **Automated Accessibility (WCAG 2.2 AA)** | **0 violations** across all 16 audited routes on Desktop and Mobile (`375px`) via `@axe-core/playwright` |
| **Automated CI Verification** | **Biome lint**, strict TypeScript (`noUncheckedIndexedAccess`), BC PIPA media guardrails, and **80/80 Playwright E2E checks** passing in GitHub Actions |

---

## Architecture Overview

```mermaid
flowchart LR
  Visitor["Visitor (Mobile / Desktop)"] --> Edge["Cloudflare Edge CDN (YVR / YYC)"]
  Edge -->|"Static HTML, CSS, AVIF/WebP, Fonts + CSP/HSTS"| Static["Static Assets (Astro 7.5.3)"]
  Visitor -->|"Free Estimate Request"| Worker["Cloudflare Worker (Astro Action + Middleware)"]
  Worker -->|"Fail-Closed Verification"| Turnstile["Cloudflare Turnstile"]
  Worker -->|"Strict Enum and Regex Check"| Zod["Zod 4 (astro/zod)"]
  Zod -->|"Transactional Alert"| Email["src/lib/email.ts (LeadEmailProvider: Console / Resend)"]
  Visitor -->|"Call or Schedule Visit"| Phone["+1 236-338-3694"]
```

- **Static-First Edge Delivery:** `output: 'static'` and `session: false` avoid unused KV provisioning while keeping pages fast on Cloudflare's Vancouver (`YVR`) and Calgary (`YYC`) PoPs.
- **Defense-in-Depth Security:** Runtime secrets read via `cloudflare:workers` `env`, fail-closed Turnstile verification with hostname and timeout checks, strict Zod enums, CRLF-sanitized email headers, and CSP/HSTS/COOP/CORP headers on both static assets (`public/_headers`) and Worker responses (`src/middleware.ts`).
- **Interactive Mobile Showroom:** 18 curated Canadian flooring styles with category/tone/pet/strata/mobility filters, `Daylight 5000K` vs. `Warm Evening 2700K` preview, native HTML `<dialog>` grain lightbox, side-by-side sample comparator, and `sessionStorage` handoff to `/contact/`.
- **Local SEO, GEO, and BC Compliance:** Equal 4-city Central Okanagan coverage with verified local neighbourhoods, bespoke interactive SVG map with 7 Okanagan landmarks, typed `schema-dts` JSON-LD (`WebSite`, `HomeAndConstructionBusiness`, `Service`, `FAQPage`, `CreativeWork`, `BreadcrumbList`) omitting self-serving reviews, WorkSafeBC OHS s. 20.112 disclosures, and BC PIPA privacy rules.

---

## Commands

```bash
pnpm install        # Install dependencies (pnpm 12 + Node 22+)
pnpm dev            # Local development on Cloudflare workerd runtime
pnpm lint           # Biome static analysis across src, tests, and scripts
pnpm check          # Astro check + strict TypeScript validation
pnpm check:media    # Enforce BC PIPA media hygiene (0 raster images in public/)
pnpm build          # Production build with AVIF/WebP compilation and timings
pnpm test:e2e       # Run all 80 Playwright WCAG 2.2, security, no-JS SEO, and lead-flow tests
```

## Documentation Index

- [Engineering Case Study](docs/case-study.md)
- [Architecture and Route Map](docs/architecture.md)
- [Design Tokens and WCAG Matrix](docs/design-tokens.md)
- [Content and Voice Guide](docs/content-guide.md)
- [Media Replacement Tracker](docs/media-replacement-tracker.md)
- [Architecture Decision Records (ADRs 0001 to 0005)](docs/adr/)
- [Engineering Learnings Log](.agent/LEARNINGS.md)
- [Deployment, DNS, and Resend Runbook](docs/runbooks/deploy-and-dns.md)
- [Google Business Profile and Local Citations Runbook](docs/runbooks/gbp-and-citations.md)

## Licence

Copyright (c) 2026 Lucas Resende and `L&I Flooring Services`. **All Rights Reserved.** See [`LICENSE`](LICENSE).
