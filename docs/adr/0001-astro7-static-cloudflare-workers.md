# ADR 0001: Astro 7.5 Static-First Architecture on Cloudflare Workers (`cf` CLI v15)

- **Status:** Accepted
- **Date:** 2026-12-28

## Context

`liflooring.ca` is a local service-area business platform for `L&I Flooring Services` (West Kelowna, Kelowna, Lake Country, Peachland, BC). Its sole business goals are local Google/AI discovery, trust establishment, and lead capture. It has no blog publishing pipeline, no user authentication, and no persistent user sessions.

## Decision

Adopt **Astro 7.5.3** with `output: 'static'`, `session: false`, `@astrojs/cloudflare` v15 (`cf` CLI + `cloudflare.config.ts`), `imageService: 'compile'`, and Tailwind CSS v4.3.5 (`@tailwindcss/vite`, `image.responsiveStyles: false`). Use opt-in edge execution (`export const prerender = false`) strictly for lead-capture Astro Actions.

## Consequences

- **Positive:** 0 KB client-side JS across all commercial, service, and city pages; complete server-rendered HTML for search engines and AI retrieval crawlers; USD 0/month base infrastructure cost on Cloudflare Workers Static Assets; zero unused KV session namespaces; local `workerd` parity in dev/preview.
- **Trade-offs:** Requires discipline against legacy Astro 4/5/6 patterns (`wrangler.jsonc`, `@astrojs/tailwind`, `Astro.locals.runtime`, `astro:content` Zod), enforced via `AGENTS.md`, `.cursor/rules/`, and CI checks.
