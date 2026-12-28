# liflooring.ca (L&I Flooring Services)

- **Stack**: Astro 7.5.3 (`output: 'static'`, `session: false`) / Tailwind CSS v4.3.5 (`@tailwindcss/vite`) / Preact (islands only) / `@astrojs/cloudflare` v15 (`cf` CLI + `cloudflare.config.ts`) / pnpm 12 / Node 22+
- **Entry Points**: `astro.config.mjs`, `cloudflare.config.ts`, `src/config/site.ts`, `src/layouts/BaseLayout.astro`, `src/content.config.ts`, `src/actions/index.ts`
- **Commands**: dev `pnpm dev` | check `pnpm check` | media `pnpm check:media` | build `pnpm build` | e2e `pnpm test:e2e`
- **Docs (read on demand)**:
  - Route, component, and hydration map: `docs/architecture.md`
  - Visual tokens and WCAG matrix: `docs/design-tokens.md`
  - Content, voice, and media workflow: `docs/content-guide.md` and `docs/media-replacement-tracker.md`
  - Architectural invariants (read before changing stack, hosting, CMS, schema, or routing): `docs/adr/`
  - Historical gotchas: `.agent/LEARNINGS.md`

## Non-Inferable Constraints

- **Astro 7 / Cloudflare v15**: Never use legacy `wrangler.jsonc`, `@astrojs/tailwind`, `tailwind.config.js`, `Astro.glob()`, `Astro.locals.runtime`, `z` from `astro:content` (always `astro/zod`), or `<ClientRouter />`. Keep `session: false`, `imageService: 'compile'`, and `image.responsiveStyles: false`.
- **Astro 7 Rust Compiler**: Close all HTML tags strictly and preserve explicit whitespace around inline elements (`compressHTML: 'jsx'`).
- **0 KB JS Default**: Use native HTML/CSS (`@view-transition`, Popover API, `<details>`) for UI chrome. Hydrate Preact islands strictly with `client:visible` (never `client:load` below the fold).
- **Design and WCAG 2.2 AA/AAA**: Brand palette is `#023442` teal, `#006E2B` forest green CTA, `#FAF8F4` warm linen, `Oswald` display, `Open Sans` 17-18px body, `Source Code Pro` mono. Never place white text on `#00A846`. All interactive targets >= 48x48px with visible text labels; click-only Before/After controls (no drag-only sliders).
- **SEO, GEO, and BC Compliance**: Canadian English (`colour`, `neighbourhood`, `moulding`, `licence`). Never output `aggregateRating` or `review` in `LocalBusiness` JSON-LD. Sitemap path is `/sitemap-index.xml`. Never place job photos in `public/` (Sharp strips EXIF/GPS only from `src/`). Never mention subcontracting or outsourcing in copy. Warranty is strictly 1-Year Written Workmanship Warranty.
- **Browser Support Policy**: Allow Baseline Newly Available features (`@view-transition`, CSS Anchor Positioning, Scroll-Driven Animations) with graceful degradation and `@media (prefers-reduced-motion: no-preference)`.
