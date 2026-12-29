# System Architecture and Route Map

Living technical index of routes, content collections, UI components, and client hydration boundaries for the `L&I Flooring Services` web platform. Update this file whenever a route, island, or edge action is added or moved.

## Runtime Topology

```mermaid
flowchart LR
  Visitor["Visitor (Mobile / Desktop)"] --> Edge["Cloudflare Edge CDN (YVR / YYC)"]
  Edge -->|"0 KB JS Static HTML, CSS, AVIF/WebP, Fonts"| Assets["Static Assets (Astro 7.5.3)"]
  Visitor -->|"Estimate Submission"| Worker["Cloudflare Worker (Astro Action)"]
  Worker -->|"Verify Token"| Turnstile["Cloudflare Turnstile"]
  Worker -->|"Validate Schema"| Zod["Zod 4 (astro/zod)"]
  Zod -->|"Send Transactional Alert"| Email["src/lib/email.ts (Console / Resend)"]
  Visitor -->|"Direct Call or Photo/Video SMS"| Phone["+1 236-338-3694"]
```

## Route and Hydration Matrix

| Route | Source File | Collection / Data | Hydration Mode | JS Budget |
| :--- | :--- | :--- | :--- | :--- |
| `/` | `src/pages/index.astro` | `services`, `areas`, `samples`, `projects`, `SITE` | Static | 0 KB |
| `/services/` | `src/pages/services/index.astro` | `services` | Static | 0 KB |
| `/services/[slug]/` | `src/pages/services/[slug].astro` | `services` (6 core services) | Static | 0 KB |
| `/service-areas/` | `src/pages/service-areas/index.astro` | `areas` | Static | 0 KB |
| `/service-areas/[city]/` | `src/pages/service-areas/[city].astro` | `areas` (4 Okanagan cities) | Static | 0 KB |
| `/samples/` | `src/pages/samples.astro` | `samples` | Static + `SampleSelector` (`client:visible`) | ~4 KB (Preact) |
| `/projects/` | `src/pages/projects/index.astro` | `projects` | Static | 0 KB |
| `/projects/[slug]/` | `src/pages/projects/[slug].astro` | `projects` | Static (inline click toggle) | < 1 KB |
| `/about/` | `src/pages/about.astro` | `SITE` | Static | 0 KB |
| `/contact/` | `src/pages/contact.astro` | `SITE`, `services` | Static + `EstimateForm` (`client:visible`) | ~5 KB (Preact) |
| `/privacy-policy/` | `src/pages/privacy-policy.astro` | `SITE` | Static | 0 KB |
| `/robots.txt` | `src/pages/robots.txt.ts` | `SITE.domain` | Prerendered endpoint | 0 KB |
| `/_actions/*` | `src/actions/index.ts` | Zod 4 + Turnstile + Email | Edge Worker (`prerender = false`) | Server only |

## Directory Responsibilities

- `src/config/site.ts`: Single source of truth for NAP, phone, postal code, cities, warranty, and verified credentials.
- `src/content.config.ts`: Zod 4 (`astro/zod`) schemas for `services`, `areas`, `samples`, and `projects`.
- `src/layouts/BaseLayout.astro`: Shared document shell, Astro `<Font />` preloads, canonical URL, Open Graph metadata, `<JsonLd />`, SkipLink, Header, MobileActionBar, and Footer.
- `src/components/ui/`: 0 KB JS Design System primitives (`Button`, `Card`, `Badge`, `SectionBand`, `Container`).
- `src/components/sections/`: Composable landing sections (`TrustBar`, `ProcessSteps`, `FaqList`, `OkanaganSvgMap`, `CtaBand`, `BeforeAfterToggle`).
- `src/components/islands/`: Interactive Preact islands hydrated strictly via `client:visible`.
- `src/lib/schema.ts`: `schema-dts` typed JSON-LD builders (`WebSite`, `HomeAndConstructionBusiness`, `Service`, `FAQPage`, `CreativeWork`, `BreadcrumbList`).
- `src/lib/email.ts`: Decoupled email transport interface supporting `console` (local dev) and `resend` (production).
