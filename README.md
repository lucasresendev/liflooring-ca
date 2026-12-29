# L&I Flooring Services Web Platform

[![CI Quality Gates](https://github.com/lucasresendev/liflooring-ca/actions/workflows/ci.yml/badge.svg)](https://github.com/lucasresendev/liflooring-ca/actions/workflows/ci.yml)

Production web platform for **L&I Flooring Services**, a mobile flooring showroom and residential/commercial installation specialist serving **West Kelowna, Kelowna, Lake Country, and Peachland, BC**.

Engineered with **Astro 7.5.3**, **Tailwind CSS v4.3.5**, **Preact** (islands only), and **Cloudflare Workers Static Assets** (`cf` CLI v15) following a **0 KB client JavaScript by default** architecture, strict **WCAG 2.2 AA/AAA** accessibility, and **Spec-Driven AI Engineering** governance.

---

## Key Verified Metrics

| Metric | Measured Result |
| :--- | :--- |
| **Static Routes Compiled** | **21 pages** (Home, 6 core services, 4 Okanagan city hubs, Samples, Projects + 3 case studies, About, Contact, Privacy Policy) + edge Action Worker |
| **Production Build Speed** | **~1.6s to 2.2s** (`astro build --timings` on Vite 8 / Rolldown + Rust compiler) |
| **Client JS on Commercial Pages** | **0 KB** (native HTML/CSS navigation, `<details>` FAQs, 0 KB SVG Okanagan map, `@view-transition`) |
| **Automated Accessibility (WCAG 2.2 AA)** | **0 violations** across all 15 audited routes on Desktop and Mobile (`375px`) via `@axe-core/playwright` |
| **Automated E2E Test Suite** | **68/68 passing checks** in GitHub Actions CI (WCAG 2.2 AA, raw no-JS crawlability/JSON-LD, end-to-end sample-to-lead flow, `sessionStorage` recovery, mobile popover drawer) |
| **Image Privacy and Compression** | Sharp compile-time WebP optimization (up to **98% reduction**, e.g. `2951 kB -> 56 kB`) with automatic EXIF/GPS removal (BC PIPA) |

---

## Architecture Overview

```mermaid
flowchart LR
  Visitor["Visitor (Mobile / Desktop)"] --> Edge["Cloudflare Edge CDN (YVR / YYC)"]
  Edge -->|"0 KB JS Static HTML, CSS, WebP, Fonts"| Static["Static Assets (Astro 7.5.3)"]
  Visitor -->|"Estimate Submission"| Worker["Cloudflare Worker (Astro Action)"]
  Worker -->|"Verify Token"| Turnstile["Cloudflare Turnstile"]
  Worker -->|"Validate Input"| Zod["Zod 4 (astro/zod)"]
  Zod -->|"Transactional Alert"| Email["src/lib/email.ts (Console / Resend)"]
  Visitor -->|"Call or Photo/Video Text"| Phone["+1 236-338-3694"]
```

- **Static-First Edge Delivery:** `output: 'static'` and `session: false` prevent unused KV provisioning while keeping pages instant on Cloudflare's Vancouver (`YVR`) and Calgary (`YYC`) PoPs.
- **Selective Island Hydration:** Preact (~3 KB) hydrates strictly via `client:visible` only on `/samples/` (`SampleSelector.tsx`) and `/contact/` (`EstimateForm.tsx`).
- **Brand-Aligned WCAG 2.2 Design System:** Deep brand teal (`#023442`), accessible forest green CTA (`#006E2B`), warm linen surfaces (`#FAF8F4`), self-hosted `Oswald` / `Open Sans` (17-18px) / `Source Code Pro` via Astro Built-in Fonts API, >= 48px touch targets, and single-click Before/After controls (SC 2.5.7).
- **Local SEO, GEO, and BC Compliance:** 4 deep anti-doorway city hubs citing real Okanagan neighbourhoods, typed `schema-dts` JSON-LD omitting self-serving `aggregateRating`/`review`, WorkSafeBC OHS s. 20.112 safe renovation disclosures, BC PIPA privacy policy, and strictly transactional CASL lead handling.

---

## Spec-Driven AI Engineering Workflow

This repository serves both as a production Canadian business platform and a transparent engineering portfolio case study showing how AI coding agents are governed with architectural discipline:

1. **Context Engineering:** Lean root [`AGENTS.md`](AGENTS.md), thin [`CLAUDE.md`](CLAUDE.md), 4 glob-scoped [`.cursor/rules/`](.cursor/rules/) files, and [`.agent/LEARNINGS.md`](.agent/LEARNINGS.md) documenting real framework edge cases.
2. **Architectural Governance:** Immutable decision records in [`docs/adr/`](docs/adr/) documenting deliberate rejections of premature complexity (cutting CMS, D1, simulators, and doorway pages from Phase 1).
3. **GitHub Flow and Releases:** 5 milestone-driven sprints (`v0.1.0` -> `v1.1.0`), atomic Issues, feature branches, Conventional Commits, Pull Requests, and mandatory CI quality gates.

Read the full breakdown in **[`docs/case-study.md`](docs/case-study.md)**.

---

## Commands

```bash
pnpm install        # Install dependencies (pnpm 12 + Node 22+)
pnpm dev            # Local development on Cloudflare workerd runtime
pnpm check          # Astro check + strict TypeScript validation
pnpm check:media    # Enforce BC PIPA media hygiene (0 raster images in public/)
pnpm build          # Production build with timings
pnpm test:e2e       # Run all 68 Playwright WCAG 2.2, no-JS SEO, and lead-flow tests
```

## Documentation Index

- [Engineering Case Study](docs/case-study.md)
- [Architecture and Route Map](docs/architecture.md)
- [Design Tokens and WCAG Matrix](docs/design-tokens.md)
- [Content and Voice Guide](docs/content-guide.md)
- [Media Replacement Tracker](docs/media-replacement-tracker.md)
- [Architecture Decision Records (ADRs 0001 to 0005)](docs/adr/)
- [Deployment, DNS, and Resend Runbook](docs/runbooks/deploy-and-dns.md)
- [Google Business Profile and Local Citations Runbook](docs/runbooks/gbp-and-citations.md)
