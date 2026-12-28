# Changelog

All notable changes to `liflooring.ca` are documented in this file.
This project follows [Semantic Versioning](https://semver.org/) and [Conventional Commits v1.0.0](https://www.conventionalcommits.org/).

## [1.0.0] - 2026-12-28

### Added
- Brand-aligned `1200x630` Open Graph image (`src/assets/brand/og-home.png`) wired cleanly through `BaseLayout.astro` without breaking `public/` EXIF hygiene.
- Portfolio Engineering Case Study (`docs/case-study.md`) detailing architecture decisions, Spec-Driven AI Engineering workflow, and verified build/accessibility metrics.
- Operational runbooks (`docs/runbooks/deploy-and-dns.md` and `docs/runbooks/gbp-and-citations.md`) covering `cf deploy`, `liflooring.ca` DNS/SPF/DKIM/DMARC, Resend activation, HomeStars unification, and Google Business Profile SAB setup.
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
