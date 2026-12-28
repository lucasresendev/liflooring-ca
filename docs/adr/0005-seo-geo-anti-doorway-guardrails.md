# ADR 0005: Anti-Doorway Local SEO, 4 Canonical City Hubs, and Clean Schema.org Guardrails

- **Status:** Accepted
- **Date:** 2026-12-28

## Context

Local service sites frequently suffer ranking suppression or manual actions from three common mistakes: multiplying thin neighbourhood doorway pages, injecting self-serving `aggregateRating` markup inside `LocalBusiness`, and relying on client-side SPA rendering that AI retrieval crawlers skip.

## Decision

1. Publish **4 deep hyperlocal city pages** matching confirmed service areas (`west-kelowna`, `kelowna`, `lake-country`, `peachland`) with >= 500 unique words each, citing real neighbourhoods inside structured sections rather than creating standalone neighbourhood subpages.
2. Keep the Homepage layout permanently standard and give **Waterproof Vinyl Decking Replacement** its own dedicated service route (`/services/vinyl-decking-replacement/`).
3. Emit typed Schema.org JSON-LD (`schema-dts`) for `HomeAndConstructionBusiness`, `Service`, and `BreadcrumbList`, strictly omitting `streetAddress` (SAB compliance), `aggregateRating`, and `review` from `LocalBusiness`.
4. Omit `llms.txt`, use `/sitemap-index.xml`, and rely on static HTML + native Cross-Document View Transitions (`@view-transition`) instead of `<ClientRouter />`.

## Consequences

- **Positive:** High topical authority per city URL, zero doorway-page dilution, full visibility to search engines and AI retrieval bots without JavaScript, and zero risk of Google review snippet manual actions.
- **Trade-offs:** Expanding to additional municipalities or standalone neighbourhood case-study hubs requires accumulating unique real project proof first.
