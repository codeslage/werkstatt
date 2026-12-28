import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';

// Testaufbau: baut eine kleine Astro-Seite mit dem Kit in einem Testordner und liefert Ergebnis und Dateien.
// Der Ordner liegt im Paket, damit `@codeslage/site-kit` und `astro` wie in einer Kundenseite gefunden werden.
const PACKAGE_ROOT = join(import.meta.dirname, '..', '..');
const astroPackage = createRequire(import.meta.url).resolve('astro/package.json');

export interface SiteInput {
  /** Argument von `siteKit()`, als JSON in die Konfiguration geschrieben. */
  options: unknown;
  /** Dateien relativ zum Seitenordner, z. B. `src/pages/index.astro` oder `public/_headers`. */
  files: Record<string, string>;
  /** Zusätzliche Umgebungsvariablen; `undefined` entfernt eine vorhandene. */
  env?: Record<string, string | undefined>;
}

export interface SiteResult {
  ok: boolean;
  /** Ausgabe des Builds (stdout und stderr). */
  output: string;
  /** Inhalt einer gebauten Datei; `undefined`, wenn sie fehlt. */
  built: (path: string) => Promise<string | undefined>;
  cleanup: () => Promise<void>;
}

async function writeSite(root: string, { options, files }: SiteInput): Promise<void> {
  const config = `import { siteKit } from '@codeslage/site-kit';
export default {
  site: 'https://beispiel.example',
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'never' },
  integrations: [siteKit(${JSON.stringify(options)})],
};
`;
  for (const [path, content] of Object.entries({ 'astro.config.mjs': config, ...files })) {
    await mkdir(dirname(join(root, path)), { recursive: true });
    await writeFile(join(root, path), content);
  }
}

export async function buildSite(input: SiteInput): Promise<SiteResult> {
  const root = await mkdtemp(join(PACKAGE_ROOT, 'test', '.tmp-'));
  await writeSite(root, input);
  const { bin } = JSON.parse(await readFile(astroPackage, 'utf8')) as { bin: { astro: string } };
  const cli = join(dirname(astroPackage), bin.astro);
  const { ok, output } = await new Promise<{ ok: boolean; output: string }>((resolve) => {
    const env = { ...process.env, ASTRO_TELEMETRY_DISABLED: '1', NO_COLOR: '1', ...input.env };
    execFile(process.execPath, [cli, 'build', '--root', root], { env }, (error, stdout, stderr) => {
      resolve({ ok: error === null, output: `${stdout}\n${stderr}` });
    });
  });
  return {
    ok,
    output,
    built: (path) => readFile(join(root, 'dist', path), 'utf8').catch(() => undefined),
    cleanup: () => rm(root, { recursive: true, force: true }),
  };
}
