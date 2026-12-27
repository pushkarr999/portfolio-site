import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: process.env.SITE_URL ?? 'https://pushkarsutar.in',
  integrations: [mdx(), sitemap()],
  build: { format: 'directory' },
});
