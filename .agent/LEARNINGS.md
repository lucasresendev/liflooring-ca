# Engineering Learnings

Chronological log of non-obvious issues caught during build, testing, or upgrades, using `Symptom -> Root Cause -> Invariant`.

## 2026-12-28: pnpm v12 build script approval
- **Symptom**: `pnpm install` fails with `ERR_PNPM_IGNORED_BUILDS` for `esbuild`, `sharp`, and `workerd`.
- **Root Cause**: pnpm v12 enforces explicit supply-chain approval in `pnpm-workspace.yaml` via `allowBuilds:` rather than legacy `onlyBuiltDependencies:`.
- **Invariant**: Keep `allowBuilds: { esbuild: true, sharp: true, workerd: true }` committed in `pnpm-workspace.yaml` so CI installs cleanly without interactive prompts.

## 2026-12-28: Cloudflare v15 adapter build directory
- **Symptom**: `astro build` with `@astrojs/cloudflare` v15 emits build assets under `.cloudflare/output/v1/workers/default/assets` and drops `wrangler.jsonc`.
- **Root Cause**: `@astrojs/cloudflare` v15 migrated from `wrangler` to the `cf` CLI and `cloudflare.config.ts`.
- **Invariant**: Always ignore `.cloudflare/` and `.cf/` in `.gitignore` and keep configuration in `cloudflare.config.ts` with `compatibilityDate >= '2026-08-04'`.

## 2026-12-28: Tailwind CSS v4 `@layer` vs Astro responsive image styles
- **Symptom**: Tailwind utility classes on `<Image />` can lose cascade precedence against Astro's unlayered responsive image CSS.
- **Root Cause**: Tailwind v4 compiles utilities inside `@layer utilities`, which has lower priority than unlayered styles.
- **Invariant**: Keep `image.responsiveStyles: false` in `astro.config.mjs` and size images with explicit container classes and aspect ratios.

## 2026-12-28: Astro 7 auto-backgrounding breaks Playwright `webServer`
- **Symptom**: `playwright test` fails immediately with `Error: Process from config.webServer exited early` when run by an AI coding agent.
- **Root Cause**: Astro 7 automatically enables `--background` mode for `astro dev` and `astro preview` when it detects an AI agent environment, causing the foreground process to exit with code 0.
- **Invariant**: Always pass `--ignore-lock` to `astro preview` in `playwright.config.ts` (Astro 7 yields agent-inferred backgrounding when `--ignore-lock` is set), keeping the server in the foreground deterministically across both CI and AI agent sessions.

## 2026-12-28: Cloudflare Workers v15 runtime secrets vs `import.meta.env`
- **Symptom**: Production runtime secrets deployed via `cf deploy --secrets-file .secrets` resolve to `undefined` when read through `import.meta.env` inside Astro Actions.
- **Root Cause**: `import.meta.env` is inlined at build time by Vite; Worker runtime secrets live on the `cloudflare:workers` `env` export.
- **Invariant**: Always read server secrets from `import { env } from 'cloudflare:workers'` (with typed declarations in `src/env.d.ts` and local fallback), and fail closed in `EMAIL_MODE=resend` if `TURNSTILE_SECRET_KEY` or `RESEND_API_KEY` is absent.

## 2026-12-28: Astro `<Picture>` defaults to massive PNG fallbacks
- **Symptom**: Switching `<Image>` to `<Picture formats={['avif', 'webp']} />` generated multi-megabyte `.png` fallback files (e.g. `2951 kB -> 4349 kB` PNG).
- **Root Cause**: Astro's `<Picture>` defaults `fallbackFormat` to `'png'` when omitted.
- **Invariant**: Always pass `fallbackFormat="webp"` explicitly on `<Picture>` components so only compact AVIF and WebP variants are emitted.

## 2026-12-28: `<fieldset>` intrinsic `min-inline-size` breaks mobile horizontal pill scrollers
- **Symptom**: Replacing `<div role="group">` with `<fieldset class="flex-nowrap overflow-x-auto">` widened the mobile page beyond `375px` and broke Playwright mobile click targets.
- **Root Cause**: HTML `<fieldset>` carries a UA stylesheet `min-inline-size: min-content` that prevents shrinking below unwrapped flex children.
- **Invariant**: Always apply `min-w-0` on `<fieldset>` and place horizontal `.pill-scroller` (`overflow-x-auto`) on a child `<div>` inside the `<fieldset>`.
