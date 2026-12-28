import base from '@codeslage/config/eslint';
import astro from 'eslint-plugin-astro';
import { defineConfig } from 'eslint/config';

// Gemeinsame Regeln plus Astro für apps/web (Plan 06, T-01). Astro gehört nicht in packages/config,
// weil nicht jedes Projekt Astro nutzt (Artikel XIII).
// Der Worker apps/docs-trigger ist JavaScript (Plan 05, T-36); seine Laufzeit-Globale kennt no-undef sonst nicht.
const WORKER_GLOBALS = Object.fromEntries(
  ['AbortSignal', 'Response', 'TextEncoder', 'console', 'crypto', 'fetch'].map((name) => [name, 'readonly']),
);

// Die gemeinsamen Browser-Prüfungen des Site-Kits sind JavaScript, weil Kundenseiten sie aus node_modules laden
// (Plan 11, Vertrag für PR-01). Ihre evaluate-Funktionen laufen im Browser.
const BROWSER_GLOBALS = Object.fromEntries(
  ['HTMLElement', 'URL', 'caches', 'document', 'indexedDB', 'localStorage', 'navigator', 'sessionStorage'].map(
    (name) => [name, 'readonly'],
  ),
);

// Die Module des Site-Kits laufen unter Node (astro.config) und im Endpunkt für /theme.css.
const KIT_SOURCE_GLOBALS = { URL: 'readonly', Response: 'readonly' };

export default defineConfig(
  { ignores: ['**/.astro/**', '**/dist-*/**', 'packages/*/test/.tmp-*/**'] },
  base,
  astro.configs.recommended,
  { files: ['apps/docs-trigger/src/**/*.js'], languageOptions: { globals: WORKER_GLOBALS } },
  { files: ['packages/site-kit/src/**/*.js'], languageOptions: { globals: KIT_SOURCE_GLOBALS } },
  { files: ['packages/site-kit/testing/**/*.js'], languageOptions: { globals: BROWSER_GLOBALS } },
);
