# Engineering Case Study: L&I Flooring Services Web Platform

**Project:** Production web platform for `L&I Flooring Services` (West Kelowna, Kelowna, Lake Country, and Peachland, BC)  
**Stack:** Astro 7.5.3, Tailwind CSS v4.3.5 (`@tailwindcss/vite`), Preact (islands only), `@astrojs/cloudflare` v15 (`cf` CLI), Playwright + `@axe-core/playwright`  
**Methodology:** Lean Agile / GitHub Flow with 5 Milestones (`v0.1.0` to `v1.1.0`), Conventional Commits, ADRs, and Spec-Driven AI Engineering

---

## 1. The Real Business Problem

`L&I Flooring Services` is a hands-on residential and commercial flooring specialist based in West Kelowna, BC. Unlike a content publisher or SaaS dashboard, the business has **zero blog publishing workflow and zero user logins**. Its entire digital mission is concrete:

1. Appear prominently in local Google searches and AI recommendations across **West Kelowna, Kelowna, Lake Country, and Peachland**.
2. Earn immediate homeowner trust (30+ families and 65+ Okanagan downsizers) through clear credentials (WorkSafeBC, CGL insurance, Okanagan ICBL, 1-Year Written Workmanship Warranty) and authentic project photography.
3. Convert visitors cleanly via a mobile showroom sample picker, direct click-to-call/SMS, and a low-friction free estimate form at near-zero monthly infrastructure cost.

---

## 2. Architectural Judgment: Cutting Scope Over Building Hype

Initial exploratory drafts proposed a complex launch stack: a Git-based CMS with authentication Worker, Cloudflare D1 + Drizzle ORM, S3 Multipart 4K video uploads, three custom Web Audio/Canvas simulators, self-hosted MapLibre PMTiles, an offline field PWA, and a paid USD CRM subscription.

Before writing a single line of application code, every technical recommendation was audited against late-December 2026 platform documentation and real business ROI, resulting in **5 documented Architecture Decision Records (`docs/adr/`)**:

- **ADR 0001 (Astro 7.5.3 Static-First + Cloudflare `cf` v15):** Chose static HTML generation (`output: 'static'`, `session: false`) with opt-in edge Actions over Next.js/Webflow. Caught and applied the `@astrojs/cloudflare` v15 breaking migration from `wrangler.jsonc` to `cf` + `cloudflare.config.ts`, disabled unused KV session provisioning (`session: false`), and fixed Tailwind v4 `@layer` cascade conflicts via `image.responsiveStyles: false`.
- **ADR 0002 (Typed Git Collections Over CMS):** Replaced CMS + D1 database overhead with Zod 4 (`astro/zod`) Content Layer collections in Git, removing authentication attack surfaces while guaranteeing compile-time schema validation and Sharp EXIF/GPS stripping for BC PIPA privacy.
- **ADR 0003 (Brand Alignment + WCAG 2.2 AA/AAA):** Resolved an internal design conflict by aligning tokens strictly to the official logo (`#023442` Deep Teal, `#006E2B` Forest Green, `#FAF8F4` Warm Linen, `Oswald` + `Open Sans` + `Source Code Pro`), banning white text on bright logo emerald (`#00A846`), enforcing >= 48x48px touch targets, and implementing click-only Before/After controls (SC 2.5.7).
- **ADR 0004 (Decoupled Lead Pipeline):** Built a Zod 4 Astro Action with a clean `LeadEmailProvider` interface (`src/lib/email.ts`) running zero-cost console mode locally and plug-and-play **Resend** in production, paired with 1-tap `sms:` video sharing instead of an overbuilt 400 MB video upload pipeline.
- **ADR 0005 (Anti-Doorway SEO/GEO):** Rejected thin neighbourhood doorway subpages in favour of 4 deep municipal hub pages citing real Okanagan neighbourhoods, omitted self-serving `aggregateRating`/`review` from `LocalBusiness` JSON-LD, dispensed with `llms.txt`, and replaced `<ClientRouter />` with native Cross-Document View Transitions (`@view-transition`).

---

## 3. Spec-Driven AI Engineering Workflow

Rather than ad-hoc prompting, AI coding agents were governed through a structured 3-tier system:

1. **Context Engineering:** A lean `< 30-line` root `AGENTS.md`, thin `CLAUDE.md` pointer, 4 glob-scoped `.cursor/rules/*.mdc` guardrails, and an engineering gotcha log (`.agent/LEARNINGS.md`) capturing real Astro 7 / pnpm v12 edge cases (such as `pnpm-workspace.yaml` `allowBuilds` and `astro preview --ignore-lock` for Playwright).
2. **Parallel Research Delegation:** Isolated research subagents verified late-2026 platform APIs, British Columbia legal compliance (WorkSafeBC OHS s. 20.112, BCBC Section 9.11 STC vs IIC distinction, BC PIPA, CASL), hyperlocal Okanagan neighbourhood facts, and commercially licensed stock photography (never scraping copyrighted retailer photos).
3. **GitHub Flow and Deterministic Gates:** Every milestone shipped via atomic GitHub Issues, feature branches, Conventional Commits, Pull Requests, and automated GitHub Actions CI.

---

## 4. Verified Outcomes

- **21 static routes + edge Action Worker** compiled cleanly in **~1.6s to 2.2s** with zero TypeScript or Astro diagnostics across 43 source files.
- **0 KB client JavaScript** on Home, all 6 service pages, all 4 Okanagan city pages, About, and Privacy Policy. Interactive Preact islands load strictly via `client:visible` on `/samples/` and `/contact/`.
- **68/68 automated Playwright tests passing in CI** across Desktop Chrome and Mobile `375px` viewports:
  - **0 WCAG 2.2 AA violations** (`@axe-core/playwright`) on all 15 audited routes.
  - **100% raw HTML crawlability with JavaScript disabled** (`h1`, NAP, canonical, `robots.txt`, `/sitemap-index.xml`, and clean JSON-LD).
  - **End-to-end interactive funnel verified** (`/samples/` filter -> sample selection -> `/contact/` prefill -> Astro Action submission -> confirmation reference).
- **Image optimization and privacy:** Real craftsmanship photography compressed up to 98% (e.g., `2951 kB -> 56 kB` WebP) with automatic EXIF/GPS removal, enforced by `scripts/check-media.mjs`.
