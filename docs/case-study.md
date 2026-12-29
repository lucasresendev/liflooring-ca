# Engineering Case Study: L&I Flooring Services Web Platform

**Client:** `L&I Flooring Services` (Central Okanagan, BC: Kelowna, West Kelowna, Lake Country, and Peachland)  
**Stack:** Astro 7.5.3, Tailwind CSS v4.3.5 (`@tailwindcss/vite`), Preact (islands only), Biome, `@astrojs/cloudflare` v15 (`cf` CLI), Playwright + `@axe-core/playwright`  
**Delivery Model:** 6 incremental milestones (`v0.1.0` to `v1.2.0`) shipped via GitHub Issues, Pull Requests, Conventional Commits, ADRs, and automated CI gates

---

## 1. The Business Problem

`L&I Flooring Services` is a hands-on residential and commercial flooring contractor operating an in-home mobile showroom across the Central Okanagan. Unlike a publication or SaaS app, the business has **no blog workflow and no user logins**. The platform has three concrete jobs:

1. Rank clearly in local search and AI answers across **Kelowna, West Kelowna, Lake Country, and Peachland** with genuine neighbourhood and BC building/strata detail.
2. Build immediate homeowner trust through Lucas's own photography, WorkSafeBC/CGL/ICBL credentials, and a plain-language 1-Year Written Workmanship Warranty.
3. Let homeowners browse realistic sample styles, narrow down up to 5 boards, and book a **free in-person measure** with near-zero monthly hosting overhead.

---

## 2. Cutting Scope Over Building Complexity

Early exploratory notes proposed a heavy launch stack: a Git-backed CMS with auth Worker, Cloudflare D1 + Drizzle ORM, 4K video multipart uploads, custom Web Audio/Canvas simulators, self-hosted MapLibre PMTiles, an offline PWA, and a paid CRM subscription.

Before writing application code, every proposal was checked against late-2026 platform documentation and business ROI, resulting in **5 Architecture Decision Records (`docs/adr/`)**:

- **ADR 0001 (Astro 7.5.3 Static-First + Cloudflare `cf` v15):** Selected static HTML delivery (`output: 'static'`, `session: false`) with opt-in edge Actions for lead submission. Adopted the `@astrojs/cloudflare` v15 migration from `wrangler.jsonc` to `cf` + `cloudflare.config.ts`, disabled unused KV sessions, and set `image.responsiveStyles: false` to avoid Tailwind v4 `@layer` specificity conflicts.
- **ADR 0002 (Typed Git Collections Over CMS):** Replaced CMS + database overhead with Zod 4 (`astro/zod`) Content Layer collections in Git, giving compile-time schema validation and automatic Sharp EXIF/GPS stripping for BC PIPA privacy.
- **ADR 0003 (Brand Alignment + WCAG 2.2 AA/AAA):** Aligned tokens to the real brand palette (`#023442` Deep Teal, `#006E2B` Forest Green CTA, `#FAF8F4` Warm Linen, `Oswald` + `Open Sans` + `Source Code Pro`), banned white text on `#00A846`, enforced `>= 48px` interactive targets, and shipped click-only project view switches (SC 2.5.7).
- **ADR 0004 (Decoupled Lead Pipeline):** Implemented a Zod 4 Astro Action reading Cloudflare runtime secrets via `cloudflare:workers` `env`, fail-closed Turnstile verification, and a typed `LeadEmailProvider` interface (`console` in local/CI, **Resend** in production). Removed remote photo/video quoting completely to match how the contractor actually works (free in-person measurement).
- **ADR 0005 (Anti-Doorway SEO/GEO):** Rejected thin neighbourhood doorway subpages in favour of 4 rich municipal hubs plus 1 high-intent Condo/Strata acoustic page, omitted self-serving `aggregateRating`/`review` from `LocalBusiness` JSON-LD, skipped `llms.txt`, and used native Cross-Document View Transitions (`@view-transition`).

---

## 3. Keeping AI-Assisted Changes Disciplined

AI coding tools accelerate scaffolding, but without guardrails they drift quickly into outdated framework APIs, subtle security mistakes, or generic copy. Four practical habits kept the codebase tight:

1. **Short, Concrete Repo Rules:** A lean root `AGENTS.md` (under 30 lines) and scoped `.cursor/rules/*.mdc` files list exact non-negotiables (`cloudflare:workers` secrets, no raster files in `public/`, Canadian English, no self-serving review schema).
2. **Written Engineering Learnings (`.agent/LEARNINGS.md`):** Every surprising edge case caught during builds or tests (`pnpm v12 allowBuilds`, Astro 7 `--ignore-lock` for Playwright, `<Picture fallbackFormat="webp">` avoiding multi-megabyte PNGs, `<fieldset>` intrinsic width breaking mobile scroll) was logged as `Symptom -> Root Cause -> Invariant` so it never recurred.
3. **Independent Audits Before Release:** Dedicated audit passes caught real production issues before launch, including build-time `import.meta.env` vs. Cloudflare Worker runtime secrets, fail-open Turnstile handling, off-screen focusable links (`inert`), SVG font hash fallback, and visually mismatched stock photos.
4. **Deterministic CI Gates:** Every PR must pass Biome lint, `astro check && tsc --noEmit` (with `noUncheckedIndexedAccess`), `check-media.mjs`, production build, and all 80 Playwright Desktop/Mobile tests before merge.

---

## 4. Verified Outcomes (`v1.2.0`)

- **23 static routes + edge Action Worker and security middleware**, compiling cleanly with AVIF + WebP `<Picture>` assets (up to 99.5% compression, e.g. `2951 kB -> 13 kB` AVIF).
- **Lean runtime footprint:** Global CSS `8.8 KB gzip`; zero framework runtime JS on commercial pages (`< 0.5 KB` vanilla helpers); lazy `client:visible` Preact islands (`~12.3 KB gzip` on `/samples/` for 18 styles + lighting preview + native `<dialog>` comparator; `~17.8 KB gzip` on `/contact/`).
- **80/80 automated Playwright checks passing in CI** across Desktop Chrome and Mobile `375px` viewports:
  - **0 WCAG 2.2 AA violations** (`@axe-core/playwright`) on all 16 audited routes.
  - **100% raw HTML crawlability with JavaScript disabled** (`h1`, NAP, canonical, dynamic `robots.txt`, `/sitemap-index.xml`, `WebSite`/`HomeAndConstructionBusiness`/`FAQPage`/`CreativeWork` JSON-LD).
  - **Security and interactive UX verified** (`public/_headers` CSP/HSTS/COOP/CORP, Action enum/phone validation and honeypot, mobile header `Call` fade + `inert`, modal `<dialog>` navigation, 18-sample showroom lighting preview and comparator, `sessionStorage` recovery).
