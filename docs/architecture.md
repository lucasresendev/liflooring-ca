# System Architecture and Route Map

Living technical index of routes, content collections, UI components, and client hydration boundaries for the `L&I Flooring Services` web platform. Update this file whenever a route, island, or edge action is added or moved.

## Runtime Topology

```mermaid
flowchart LR
  Visitor["Visitor (Mobile / Desktop)"] --> Edge["Cloudflare Edge CDN (YVR / YYC)"]
  Edge -->|"Static HTML, CSS, AVIF/WebP, Fonts + CSP/HSTS"| Assets["Static Assets (Astro 7.5.3)"]
  Visitor -->|"Free Estimate Request"| Worker["Cloudflare Worker (Astro Action + Middleware)"]
  Worker -->|"Fail-Closed Verification"| Turnstile["Cloudflare Turnstile"]
  Worker -->|"Validate Schema"| Zod["Zod 4 (astro/zod)"]
  Zod -->|"Send Transactional Alert"| Email["src/lib/email.ts (LeadEmailProvider)"]
  Visitor -->|"Call or Schedule Visit"| Phone["+1 236-338-3694"]
```

## Route and Hydration Matrix

| Route | Source File | Collection / Data | Hydration Mode | Client JS (Gzip) |
| :--- | :--- | :--- | :--- | :--- |
| `/` | `src/pages/index.astro` | `services`, `areas`, `samples`, `projects`, `SITE` | Static | `< 0.5 KB` vanilla chrome |
| `/services/` | `src/pages/services/index.astro` | `services` (7 pages) | Static | `< 0.5 KB` vanilla chrome |
| `/services/[slug]/` | `src/pages/services/[slug].astro` | `services` (6 core + Condo/Strata) | Static | `< 0.5 KB` vanilla chrome |
| `/service-areas/` | `src/pages/service-areas/index.astro` | `areas` | Static | `< 0.5 KB` vanilla chrome |
| `/service-areas/[city]/` | `src/pages/service-areas/[city].astro` | `areas` (4 Okanagan cities) | Static | `< 0.5 KB` vanilla chrome |
| `/samples/` | `src/pages/samples.astro` | `samples` (18 styles) | Static + `SampleSelector` (`client:visible`) | `~12.3 KB` (Preact + showroom) |
| `/projects/` | `src/pages/projects/index.astro` | `projects` | Static | `< 0.5 KB` vanilla chrome |
| `/projects/[slug]/` | `src/pages/projects/[slug].astro` | `projects` | Static (inline click toggle) | `< 0.7 KB` vanilla |
| `/about/` | `src/pages/about.astro` | `SITE` | Static | `< 0.5 KB` vanilla chrome |
| `/contact/` | `src/pages/contact.astro` | `SITE`, `samples` | Static + `EstimateForm` (`client:visible`) | `~17.8 KB` (Preact + Actions) |
| `/privacy-policy/` | `src/pages/privacy-policy.astro` | `SITE` | Static | `< 0.5 KB` vanilla chrome |
| `/robots.txt` | `src/pages/robots.txt.ts` | `SITE.domain` | Prerendered endpoint | `0 KB` |
| `/_actions/*` | `src/actions/index.ts` | `cloudflare:workers` + Zod 4 + Turnstile + Email | Edge Worker (`prerender = false`) | Server only |

*(Vanilla chrome scripts cover the native `<dialog>` mobile menu trigger and `IntersectionObserver` syncing `MobileActionBar` visibility and `inert` state with the top mobile `Call` button.)*

## Directory Responsibilities

- `src/config/site.ts`: Single source of truth for NAP, phone, cities (`CITY_NAMES`), services (`SERVICE_OPTIONS` / `SERVICE_LABELS`), warranty, and verified credentials.
- `src/content.config.ts`: Zod 4 (`astro/zod`) schemas for `services`, `areas`, `samples`, and `projects`.
- `src/middleware.ts` and `public/_headers`: Defense-in-depth CSP, HSTS, X-Frame-Options, COOP, CORP, Permissions-Policy, and immutable `/_astro/*` caching across both static assets and Worker routes.
- `src/layouts/BaseLayout.astro`: Shared document shell, Astro `<Font />` loading, canonical URL, Open Graph metadata, `<JsonLd />`, SkipLink, Header, MobileActionBar, and Footer.
- `src/components/ui/`: Static Design System primitives (`Button`, `Card`, `Badge`, `SectionBand`, `Container`, `ArrowIcon`).
- `src/components/sections/`: Shared sections (`TrustBar`, `ProcessSteps`, `FaqList`, `OkanaganSvgMap`, `CtaBand`, `BeforeAfterToggle`, `ProjectCard`, `SidebarEstimateCard`).
- `src/components/islands/`: Interactive Preact islands hydrated strictly via `client:visible` (`SampleSelector.tsx`, `EstimateForm.tsx`).
- `src/lib/schema.ts`: `schema-dts` typed JSON-LD builders (`WebSite`, `HomeAndConstructionBusiness`, `Service`, `FAQPage`, `CreativeWork`, `BreadcrumbList`).
- `src/lib/email.ts`: Typed `LeadEmailProvider` transport supporting `console` (local dev) and fail-closed `resend` (production) with CRLF header sanitization and fetch timeouts.
