import starlight from '@astrojs/starlight';
import { defineConfig } from 'astro/config';

// Docs-Portal (Plan 05, ADR 0013): statische Site aus dem Inhalt, den `cwk collect` einsammelt. Dieselbe App baut
// die öffentliche und später die interne Site; welche, entscheidet allein der eingesammelte Inhalt.
export default defineConfig({
  site: process.env.DOCS_SITE ?? 'https://docs.codeslage.de',
  outDir: process.env.DOCS_OUT_DIR ?? './dist',
  integrations: [
    starlight({ title: 'codeslage Doku', defaultLocale: 'root', locales: { root: { label: 'Deutsch', lang: 'de' } } }),
  ],
});
