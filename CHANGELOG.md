# Changelog

All notable changes to `liflooring.ca` are documented in this file.
This project follows [Semantic Versioning](https://semver.org/) and [Conventional Commits v1.0.0](https://www.conventionalcommits.org/).

## [Unreleased]

## [0.1.0] - 2026-12-28

### Added
- Astro 7.5.3 static-first scaffold (`output: 'static'`, `session: false`), Tailwind CSS v4.3.5 (`@tailwindcss/vite`), and `@astrojs/cloudflare` v15 (`cf` CLI + `cloudflare.config.ts`).
- Self-hosted typography (`Oswald`, `Open Sans`, `Source Code Pro`) via Astro Built-in Fonts API.
- 3-tier AI Context Engineering layer: lean `AGENTS.md`, `CLAUDE.md`, 4 glob-scoped `.cursor/rules/*.mdc`, `.agent/LEARNINGS.md`, living `docs/`, and ADRs 0001 to 0005.
- Brand-aligned Design System primitives (`Button`, `Card`, `Badge`, `Container`, `SectionBand`), 0 KB JS navigation (`Header`, `MobileActionBar`, `Footer`, `Breadcrumbs`), `TrustBar`, `FaqList`, `CtaBand`, and `schema-dts` typed JSON-LD (`src/lib/schema.ts`).
- Automated QA pipeline: `scripts/check-media.mjs` (BC PIPA EXIF guardrail), Playwright + `@axe-core/playwright` (`wcag22aa`), no-JS SEO/JSON-LD verification, and GitHub Actions CI workflow.
