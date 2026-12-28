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
