import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://beispiel.example',
  output: 'static',
  outDir: process.env.DEMO_OUT_DIR ?? './dist',
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'never' },
});
