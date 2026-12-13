import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://velhoblog.online',
  integrations: [sitemap()],
  image: { layout: 'constrained' },
});
