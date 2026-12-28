# L&I Flooring Services (`liflooring.ca`)

Production web platform for **L&I Flooring Services**, a residential and commercial mobile flooring showroom and installation specialist serving **West Kelowna, Kelowna, Lake Country, and Peachland, BC**.

Built with **Astro 7.5**, **Tailwind CSS v4**, and **Cloudflare Workers Static Assets** (`cf` CLI v15) following a **0 KB client-side JavaScript by default** architecture, strict **WCAG 2.2 AA/AAA** accessibility, and **Spec-Driven AI Engineering** practices.

## Architecture Overview

- **Rendering Model:** Static HTML-first (`output: 'static'`, `session: false`) with opt-in Astro Actions (`prerender = false`) for lead capture and Turnstile validation.
- **Interactivity:** Native browser APIs (`@view-transition`, Popover API, `<details>`) for UI chrome; Preact (~3 KB) islands hydrated strictly via `client:visible` only for the interactive Sample Selector and Estimate Form.
- **Design System:** Brand-aligned light-first architectural palette (`#023442` Deep Teal, `#006E2B` Forest Green, `#FAF8F4` Warm Linen) paired with self-hosted `Oswald`, `Open Sans`, and `Source Code Pro` via Astro Built-in Fonts API.
- **Compliance and Local SEO/GEO:** BC PIPA privacy safeguards, CASL transactional form handling, WorkSafeBC OHS s. 20.112 alignment, typed Schema.org JSON-LD (`schema-dts`) without self-serving review markup, and anti-doorway hyperlocal city hubs.

## Spec-Driven AI Engineering Workflow

This repository demonstrates structured human-in-the-loop engineering with AI coding agents:

1. **Context Engineering:** Lean root `AGENTS.md`, thin `CLAUDE.md` pointer, glob-scoped `.cursor/rules/*.mdc`, and on-demand `docs/` (`architecture.md`, `design-tokens.md`, `content-guide.md`).
2. **Architectural Governance:** Numbered ADRs in `docs/adr/` documenting deliberate trade-offs (e.g., Git Content Collections over CMS, static-first Cloudflare Workers over Next.js, native MPA transitions over `<ClientRouter />`).
3. **Deterministic Quality Gates:** Every Pull Request runs `pnpm check`, `pnpm build`, media hygiene checks, Playwright WCAG 2.2 (`@axe-core/playwright`), and raw no-JS crawlability verification.

## Commands

```bash
pnpm install        # Install dependencies
pnpm dev            # Run local dev server on workerd runtime
pnpm check          # Run astro check and TypeScript strict validation
pnpm build          # Production build with timings
pnpm test:e2e       # Run Playwright accessibility, no-JS SEO, and lead flow tests
```

## Documentation

- [Architecture and Route Map](docs/architecture.md)
- [Design Tokens and WCAG Matrix](docs/design-tokens.md)
- [Content and Media Guide](docs/content-guide.md)
- [Architecture Decision Records](docs/adr/)
- [Engineering Case Study](docs/case-study.md)
