import { siteKit } from '@codeslage/site-kit';
import { themes } from './src/themes.js';
import { defineConfig } from 'astro/config';

const key = process.env.DEMO_THEME ?? 'a';
if (key !== 'a' && key !== 'b') throw new Error('DEMO_THEME muss a oder b sein');
export default defineConfig({
  integrations: [siteKit({ theme: themes[key], live: process.env.DEMO_LIVE === '1' })],
  site: 'https://beispiel.example',
  output: 'static',
  outDir: process.env.DEMO_OUT_DIR ?? './dist',
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'never' },
});
