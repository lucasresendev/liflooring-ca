# ADR 0002: Typed Git Content Collections Over Headless or Git-Based CMS (Phase 1)

- **Status:** Accepted
- **Date:** 2026-12-28

## Context

Initial research drafts proposed launching with Sveltia CMS 5.0 + Cloudflare Worker Additions (authentication layer), Cloudflare D1 + Drizzle ORM, and an offline field PWA. However, the business does not publish frequent blog posts, does not require user logins, and updates project galleries infrequently.

## Decision

Manage all structured business content (`services`, `areas`, `samples`, `projects`) via **Astro Content Layer collections** validated by Zod 4 (`astro/zod`) in Git for Phase 1. Defer CMS (such as Sveltia CMS in `public/admin/`) and D1 database tables to Phase 3 unless real operational volume demands self-serve mobile publishing.

## Consequences

- **Positive:** Zero authentication attack surface, zero database administration, full compile-time type safety, automatic Sharp AVIF/WebP optimization and EXIF/GPS stripping on every image under `src/`, and faster shipping.
- **Trade-offs:** Content updates require a Git commit/PR (mitigated by `docs/content-guide.md` and AI-assisted maintenance).
