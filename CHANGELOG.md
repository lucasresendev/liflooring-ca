# Changelog

All notable changes to the `L&I Flooring Services` web platform are documented in this file.
This project follows [Semantic Versioning](https://semver.org/) and [Conventional Commits v1.0.0](https://www.conventionalcommits.org/).

## [1.2.0] - 2026-12-28

### Added
- Dedicated high-intent service page `/services/condo-strata-flooring/` covering BC strata bylaws, IIC/STC acoustic underlayments, elevator etiquette, and WorkSafeBC/CGL/ICBL approval packets.
- Expanded `/samples/` showroom from 6 to **18 curated Canadian flooring styles** with 12 visually verified `1600px` landscape swatch textures, colour tone chips, `Large Dogs and Heavy Wear` (`petFriendly`) and `Strata / Condo Quiet` filters, `Daylight 5000K` vs. `Warm Evening 2700K` lighting toggle, native `<dialog>` `Inspect Grain` lightbox, and Side-by-Side Sample Comparator.
- Optimized founder portrait (`src/assets/photos/real/lucas-founder-portrait.jpg`) integrated on `/about/`, the `/contact/` sidebar, and Homepage craftsmanship section.
- Defense-in-depth Worker security middleware (`src/middleware.ts`), expanded `public/_headers` (CSP, HSTS, COOP, CORP, immutable `/_astro/*` cache), `LeadEmailProvider` interface, `tests/e2e/security.spec.ts`, shared DRY components (`ProjectCard.astro`, `SidebarEstimateCard.astro`), Biome linting (`pnpm lint`), and proprietary All Rights Reserved `LICENSE`.

### Changed
- **Worker Secret Hardening:** Migrated `src/actions/index.ts` to read runtime secrets via `cloudflare:workers` `env`, enforced fail-closed Turnstile verification with hostname/remoteip/timeout checks, strict Zod service enums and phone digit validation, and explicit Resend error handling with CRLF header sanitization.
- **Regional Authenticity and Human Copy:** Balanced Homepage `<title>` and `<h1>` across the Central Okanagan, removed repetitive `West Kelowna`, `Local Base (V4T 2J3)`, and bridge-surcharge phrasing, completed authentic neighbourhoods across all 4 municipalities, removed remote photo/video quote prompts in favour of free in-person visits, and rewrote all FAQs in natural homeowner language.
- **Craft UI and Okanagan Map:** Upgraded `#mobile-nav` to native modal `<dialog>`, added smooth mobile header `Call` fade synced with `MobileActionBar` `inert` state, upgraded `OkanaganSvgMap.astro` with 7 local landmarks, Astro font CSS variables, and 0 KB JS `:has()` cross-highlighting, plus `.craft-brackets`, tactile button press, tape-measure `ProcessSteps`, and transform-only scroll reveals.
- **Performance and WCAG 2.2 AA/AAA:** Migrated photography to responsive `<Picture formats={['avif', 'webp']} fallbackFormat="webp" />`, trimmed font preloads, eliminated `BeforeAfterToggle` CLS, standardized `min-h-12` targets, enabled `noUncheckedIndexedAccess`, aligned documentation with verified code metrics, and expanded automated E2E verification to **80/80 passing tests**.

## [1.1.0] - 2026-12-28

### Added
- Dynamic `src/pages/robots.txt.ts` build-time endpoint driven by `PUBLIC_SITE_URL`, replacing static `public/robots.txt`.
- Enriched Schema.org `@graph` in `src/lib/schema.ts`: added `WebSite`, `FAQPage` (Home, service pages, city hubs), `CreativeWork` (project case studies), targeted city `Service` nodes, and `HomeAndConstructionBusiness` `founder`, `logo`, `image`, `knowsAbout`, and `openingHoursSpecification` (strictly omitting `aggregateRating`, `review`, and `streetAddress` per ADR 0005).
- Per-page `1200x630` Open Graph JPEG images generated at build time for service, city, and project routes.
- Accessible SVG `<ArrowIcon />` primitive, sticky floating Sample Bag tray (`data-floating-sample-bag`) with `sessionStorage` recovery, and sticky desktop conversion sidebars on service and city pages.
- Expanded Playwright E2E suite to 68 automated checks across Desktop and Mobile Chromium (`sessionStorage` recovery, mobile `popover` dismiss, `WebSite`/`FAQPage`/`CreativeWork` JSON-LD).

### Changed
- Upgraded mobile navigation from `<details>` to native HTML `popover="auto"` drawer (`#mobile-nav`) with `::backdrop`, `aria-current="page"`, and `Escape`/light-dismiss support; moved utility top bar outside sticky `<header>`.
- Refined `MobileActionBar` to 2 high-contrast buttons (`Call Now` and `Free Estimate`) with safe-area padding and post-Hero `IntersectionObserver` reveal, disabled on `/samples/` and `/contact/`.
- Visually verified and replaced 7 stock photography assets with landscape `1600px` flooring, sundeck, and wood-swatch imagery; updated `docs/media-replacement-tracker.md`.
- Upgraded `EstimateForm` city selector to 4 accessible radio cards (no silent default), unified heading, error border highlighting, SLA microcopy, and conditional Turnstile mount.
- Environment-driven site URL and contact emails (`PUBLIC_SITE_URL`, `PUBLIC_CONTACT_EMAIL`, `PUBLIC_PRIVACY_EMAIL`) with RFC 2606 defaults and regenerated `src/assets/brand/og-home.png` without hardcoded pre-registration domain strings.
- Standardized Canadian English spelling (`Mitred`) on project case studies and constrained `BeforeAfterToggle` portrait image container.

## [1.0.0] - 2026-12-28

### Added
- Brand-aligned `1200x630` Open Graph image (`src/assets/brand/og-home.png`) wired cleanly through `BaseLayout.astro` without breaking `public/` EXIF hygiene.
- Portfolio Engineering Case Study (`docs/case-study.md`) detailing architecture decisions, Spec-Driven AI Engineering workflow, and verified build/accessibility metrics.
- Operational runbooks (`docs/runbooks/deploy-and-dns.md` and `docs/runbooks/gbp-and-citations.md`) covering `cf deploy`, production `.ca` DNS/SPF/DKIM/DMARC, Resend activation, HomeStars unification, and Google Business Profile SAB setup.
- Finalized portfolio `README.md` with CI badge, Mermaid architecture diagram, and measured outcomes.

## [0.3.0] - 2026-12-28

### Added
- Interactive `/samples/` showroom with Preact `SampleSelector` island (`client:visible`), category and benefit filters, and up to 5 samples persisted to `/contact/`.
- Real craftsmanship portfolio (`/projects/` and `/projects/[slug]/`) featuring single-click accessible Before/After view toggle (`BeforeAfterToggle.astro`, WCAG 2.2 SC 2.5.7).
- `/contact/` page with Preact `EstimateForm` island (`client:visible`), progressive `:user-invalid`/ARIA validation, honeypot spam trap, Cloudflare Turnstile hook, and direct `tel:`/`sms:` photo-quote options.
- Edge Astro Action (`src/actions/index.ts`) validated with Zod 4 (`astro/zod`) and decoupled email provider (`src/lib/email.ts`) supporting local console dev mode and drop-in **Resend** production delivery.
- End-to-end Playwright lead-flow tests (`tests/e2e/lead-flow.spec.ts`), bringing total automated E2E verification to 64 checks across desktop and mobile viewports.

## [0.2.0] - 2026-12-28

### Added
- Strict Zod 4 (`astro/zod`) Content Layer schemas (`services`, `areas`, `samples`, `projects`) with 19 validated entries.
- 8 real craftsmanship photos under `src/assets/photos/real/` and 11 commercially licensed stock assets under `src/assets/photos/stock/` tracked in `docs/media-replacement-tracker.md`.
- Complete 0 KB JS static pages: Homepage (with 0 KB JS Okanagan SVG Service Area Map, Process Steps, real craftsmanship showcase, and mobile showroom preview), `/services/` + 6 core service pages (including dedicated `/services/vinyl-decking-replacement/`), `/service-areas/` + 4 hyperlocal anti-doorway Okanagan city pages (`west-kelowna`, `kelowna`, `lake-country`, `peachland`), `/about/`, and `/privacy-policy/` (BC PIPA).
- Expanded Playwright WCAG 2.2 AA and no-JS SEO/JSON-LD test suite to 44 automated checks.

## [0.1.0] - 2026-12-28

### Added
- Astro 7.5.3 static-first scaffold (`output: 'static'`, `session: false`), Tailwind CSS v4.3.5 (`@tailwindcss/vite`), and `@astrojs/cloudflare` v15 (`cf` CLI + `cloudflare.config.ts`).
- Self-hosted typography (`Oswald`, `Open Sans`, `Source Code Pro`) via Astro Built-in Fonts API.
- 3-tier AI Context Engineering layer: lean `AGENTS.md`, `CLAUDE.md`, 4 glob-scoped `.cursor/rules/*.mdc`, `.agent/LEARNINGS.md`, living `docs/`, and ADRs 0001 to 0005.
- Brand-aligned Design System primitives, 0 KB JS navigation, and `schema-dts` typed JSON-LD.
- Automated QA pipeline (`scripts/check-media.mjs`, Playwright + `@axe-core/playwright`, GitHub Actions CI).
