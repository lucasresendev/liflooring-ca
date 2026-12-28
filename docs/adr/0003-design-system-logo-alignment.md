# ADR 0003: Design System Alignment with Official Brand Logo and WCAG 2.2 AA/AAA

- **Status:** Accepted
- **Date:** 2026-12-28

## Context

Research materials contained a direct visual contradiction: `Design System.md` derived a brand-consistent palette (`#023442` teal, `#006E2B` forest green, `#FAF8F4` warm linen, `Oswald` + `Open Sans` + `Source Code Pro`) from the official `L&I Flooring Services` logo, whereas later marketing blueprints introduced an unrelated palette (`#1B2420` pine, `#8C4A27` terracotta) and serif typography (`Fraunces` + `Inter`).

## Decision

Adopt the logo-derived palette and typography from `Design System.md` as the single visual system, enhanced with WCAG 2.2 AA/AAA accessibility invariants: 17-18px body typography, >= 48x48px touch targets, explicit text labels on all icons, click-only Before/After controls (SC 2.5.7), and strict prohibition of white text on bright logo emerald (`#00A846`).

## Consequences

- **Positive:** Visual consistency across the website, vehicle signage, estimates, and logo assets, paired with AAA text legibility for both 35-54 families and 65+ Okanagan homeowners.
- **Trade-offs:** Requires custom Tailwind `@theme` tokens instead of generic template palettes, documented in `docs/design-tokens.md`.
