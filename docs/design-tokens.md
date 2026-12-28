# Design Tokens and WCAG 2.2 Matrix

Single technical reference mapping brand identity tokens (`src/styles/global.css`) to verified WCAG 2.2 AA/AAA contrast ratios and component standards.

## Colour Palette and Verified Contrast

| Token | Hex | Role | Paired Foreground | Contrast / Compliance |
| :--- | :--- | :--- | :--- | :--- |
| `--color-primary` | `#023442` | Primary headings, dark architectural bands, footer | `#FFFFFF` | ~13.9:1 (WCAG AAA) |
| `--color-secondary` | `#006E2B` | Primary CTA buttons, action links | `#FFFFFF` | ~6.35:1 (WCAG AA normal / AAA large) |
| `--color-secondary-hover` | `#005722` | Primary CTA hover state | `#FFFFFF` | ~8.6:1 (WCAG AAA) |
| `--color-brand-green` | `#00A846` | Logo accent, decorative borders and hairlines ONLY | Never pair with white text | Decorative only |
| `--color-tertiary` | `#7C4D25` | Warm cedar accent (hardwood/LVP reference) | `#FFFFFF` | ~7.4:1 (WCAG AAA) |
| `--color-surface` | `#FAF8F4` | Default page canvas (warm linen) | `#1A2023` | ~15.5:1 (WCAG AAA) |
| `--color-surface-low` | `#F2EEE7` | Alternating architectural band surface | `#1A2023` | ~14.4:1 (WCAG AAA) |
| `--color-surface-lowest` | `#FFFFFF` | Cards, inputs, comparison tables | `#1A2023` | ~16.4:1 (WCAG AAA) |
| `--color-on-surface-variant` | `#454F54` | Secondary body copy, captions, hints | `#FAF8F4` / `#FFFFFF` | ~7.3:1 to 8.1:1 (WCAG AAA) |
| `--color-outline-variant` | `#D5D0C5` | Crisp 1px hairlines and structural borders | N/A | Structural divider |
| `--color-error` | `#BA1A1A` | Validation error text and input borders | `#FFFFFF` / `#FCE8E6` | ~6.4:1 (WCAG AA) |

## Typography (Self-Hosted via Astro Built-in Fonts API)

- **Display (`--font-display`)**: `Oswald` (weights 500, 600, 700), uppercase or title case, matching the tall condensed geometric geometry of the `L&I Flooring Services` wordmark.
- **Body and UI (`--font-sans`)**: `Open Sans` (variable 400 to 700), base size `17px` (`106.25%`) on mobile/desktop, `line-height: 1.6`, max prose measure `68ch`.
- **Technical / Mono (`--font-mono`)**: `Source Code Pro` (400, 500) for `+1 236-338-3694`, `V4T 2J3`, measurements (`5 1/4"`, `20 mil`), and tabular numbers.

## Shapes, Layout, and Motion

- **Grid**: 12-column responsive container (`max-w-[1280px]`, horizontal padding `px-6` mobile / `px-8` desktop).
- **Corner Radii**: Crisp mitered geometry (`4px` controls/buttons, `8px` cards/media frames). No pill buttons.
- **Touch Targets**: Minimum `48x48px` (`min-h-12 min-w-12`) on all buttons, nav links, filter chips, and toggles.
- **Motion**: `150ms ease-out` state transitions; `@view-transition { navigation: auto; }` strictly wrapped inside `@media (prefers-reduced-motion: no-preference)`.
