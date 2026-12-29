import { defineConfig, fontProviders } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import preact from '@astrojs/preact';
import cloudflare from '@astrojs/cloudflare';
import sitemap from '@astrojs/sitemap';

const siteUrl = (process.env.PUBLIC_SITE_URL || 'https://example.ca').replace(/\/+$/, '');

export default defineConfig({
  site: siteUrl,
  trailingSlash: 'always',
  output: 'static',
  session: false,
  adapter: cloudflare({
    imageService: 'compile',
  }),
  image: {
    responsiveStyles: false,
    service: {
      entrypoint: 'astro/assets/services/sharp',
      config: {
        avif: { effort: 4, chromaSubsampling: '4:2:0' },
        webp: { effort: 6, alphaQuality: 80 },
        jpeg: { mozjpeg: true },
      },
    },
  },
  fonts: [
    {
      name: 'Oswald',
      cssVariable: '--font-display',
      provider: fontProviders.fontsource(),
      weights: ['500', '600', '700'],
      styles: ['normal'],
    },
    {
      name: 'Open Sans',
      cssVariable: '--font-sans',
      provider: fontProviders.fontsource(),
      weights: ['400 700'],
      styles: ['normal'],
    },
    {
      name: 'Source Code Pro',
      cssVariable: '--font-mono',
      provider: fontProviders.fontsource(),
      weights: ['400', '500'],
      styles: ['normal'],
    },
  ],
  security: {
    checkOrigin: true,
  },
  integrations: [
    preact(),
    sitemap({
      filter: (page) => !page.includes('/admin/') && !page.includes('/api/'),
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
