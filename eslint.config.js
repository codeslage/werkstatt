import base from '@codeslage/config/eslint';
import astro from 'eslint-plugin-astro';
import { defineConfig } from 'eslint/config';

// Gemeinsame Regeln plus Astro für apps/web (Plan 06, T-01). Astro gehört nicht in packages/config,
// weil nicht jedes Projekt Astro nutzt (Artikel XIII).
// Der Worker apps/docs-trigger ist JavaScript (Plan 05, T-36); seine Laufzeit-Globale kennt no-undef sonst nicht.
const WORKER_GLOBALS = Object.fromEntries(
  ['AbortSignal', 'Response', 'TextEncoder', 'console', 'crypto', 'fetch'].map((name) => [name, 'readonly']),
);

export default defineConfig(
  { ignores: ['**/.astro/**', '**/dist-*/**', 'packages/*/test/.tmp-*/**'] },
  base,
  astro.configs.recommended,
  {
    files: ['apps/docs-trigger/src/**/*.js'],
    languageOptions: { globals: WORKER_GLOBALS },
  },
);
