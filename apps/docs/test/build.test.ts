import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// Plan 05, T-24 (AK-11): Das Portal baut aus einem Inhaltsordner, den `cwk collect` füllt. Der Test baut mit
// Beispielinhalt und prüft Seiten, Suchindex und Sitemap.

const APP = dirname(dirname(fileURLToPath(import.meta.url)));
const CONTENT = join(APP, 'test/fixtures/content');
let outDir = '';

beforeAll(() => {
  outDir = mkdtempSync(join(tmpdir(), 'docs-build-'));
  execFileSync('pnpm', ['exec', 'astro', 'build'], {
    cwd: APP,
    env: { ...process.env, DOCS_CONTENT_DIR: CONTENT, DOCS_OUT_DIR: outDir, ASTRO_TELEMETRY_DISABLED: '1' },
    stdio: 'pipe',
  });
}, 180_000);

afterAll(() => rmSync(outDir, { recursive: true, force: true }));

describe('apps/docs: Build aus einem Inhaltsordner (T-24)', () => {
  it('erzeugt je Markdown-Datei eine Seite mit ihrem Titel', () => {
    for (const [path, title] of [
      ['index.html', 'codeslage Doku'],
      ['werkstatt/docs/betrieb/index.html', 'Betrieb'],
      ['cwk-sample/index.html', 'cwk-sample'],
    ] as const) {
      expect(readFileSync(join(outDir, path), 'utf8'), path).toContain(`<title>${title}`);
    }
  });

  it('legt einen Suchindex an', () => {
    expect(existsSync(join(outDir, 'pagefind/pagefind.js'))).toBe(true);
    expect(readdirSync(join(outDir, 'pagefind/index')).length).toBeGreaterThan(0);
  });

  it('legt eine Sitemap mit allen Seiten an', () => {
    const sitemap = readFileSync(join(outDir, 'sitemap-0.xml'), 'utf8');
    expect(sitemap).toContain('https://docs.codeslage.de/werkstatt/docs/betrieb/');
    expect(sitemap).toContain('https://docs.codeslage.de/cwk-sample/');
  });
});
