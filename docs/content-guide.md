# Content, Voice, and Maintenance Guide

Operational guide for updating services, cities, samples, and completed projects for `L&I Flooring Services`.

## Voice and Copy Rules (Canadian English)

- Use Canadian English spelling consistently: `colour`, `neighbourhood`, `moulding`, `licence`, `metre`. Balance `leveling` naturally where local search queries expect it.
- Keep tone direct, craft-focused, and honest ("company-first"). Avoid hollow marketing superlatives, em-dashes, and `&` in prose or headings (except inside the exact brand name string).
- Warranty copy must state **1-Year Written Workmanship Warranty** (never 2-year).
- Turnkey Interior Refresh copy must describe **one point of contact and one schedule** for flooring, baseboards, door/window trim, and interior painting. Never use words such as `subcontract`, `outsource`, or `third-party painters`.
- Never claim services or cities outside Phase 1 scope (`West Kelowna`, `Kelowna`, `Lake Country`, `Peachland`).

## Adding a New Completed Project

1. Copy high-resolution project photos (`>= 1200px` wide) into a new folder: `src/content/projects/<slug>/`. Never place project photos in `public/` (Sharp strips EXIF/GPS metadata automatically only for images under `src/`).
2. Create `src/content/projects/<slug>/index.md` matching the Zod 4 schema in `src/content.config.ts`.
3. Include only city and neighbourhood (never street address or homeowner last name, per BC PIPA).
4. Write descriptive `alt` text (15 to 125 characters) naming material, colour tone, finish, and city.
5. Run `pnpm check`, `pnpm check:media`, and `pnpm build` to verify schema compliance and asset compilation.

## Adding or Updating a Sample in `/samples/`

1. Save the sample board photo inside `src/content/samples/<slug>/`.
2. Add `src/content/samples/<slug>/index.md` with category, tone, waterproof/mobility/condo tags, and `isRepresentativePhoto` flag (`false` once real showroom kit photography is uploaded).
3. Update `docs/media-replacement-tracker.md` when replacing a stock placeholder with a real sample photograph.
