import { existsSync } from 'node:fs';
import { cp, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { withNoindexHeader } from './headers.js';
import { resolvePrivateDir } from './private/dir.js';
import { parseOptions } from './schema/index.js';
import { themeToCss } from './theme-css.js';

const VIRTUAL_ID = 'virtual:site-kit/config';
const RESOLVED_ID = `\0${VIRTUAL_ID}`;

/**
 * Das Modul reicht `live` an SiteLayout und das fertige CSS an den Endpunkt von /theme.css.
 * @param {{ live: boolean, themeCss: string }} config
 * @returns {{ name: string, resolveId: (id: string) => string | undefined, load: (id: string) => string | undefined }}
 */
function configModule({ live, themeCss }) {
  return {
    name: 'site-kit-config',
    resolveId: (id) => (id === VIRTUAL_ID ? RESOLVED_ID : undefined),
    load: (id) =>
      id === RESOLVED_ID
        ? `export const live = ${live};\nexport const themeCss = ${JSON.stringify(themeCss)};`
        : undefined,
  };
}

/**
 * @param {URL} dir Ausgabeordner des Builds
 */
async function addNoindexHeader(dir) {
  const file = fileURLToPath(new URL('_headers', dir));
  const existing = existsSync(file) ? await readFile(file, 'utf8') : '';
  await writeFile(file, withNoindexHeader(existing));
}

/**
 * Die echten Bilder ersetzen gleichnamige Beispielbilder.
 * @param {string} privateDir
 * @param {URL} dir Ausgabeordner des Builds
 */
async function copyPrivateImages(privateDir, dir) {
  const source = join(privateDir, 'bilder');
  if (existsSync(source)) await cp(source, fileURLToPath(new URL('bilder/', dir)), { recursive: true, force: true });
}

/**
 * Ungültige Optionen werfen schon beim Laden der Konfiguration, damit kein Build mit falschem Theme entsteht.
 * @param {unknown} options `{ theme, live }`
 * @returns {import('astro').AstroIntegration}
 */
export function siteKit(options) {
  const { theme, live = false } = parseOptions(options);
  const themeCss = themeToCss(theme);
  const privateDir = resolvePrivateDir();
  return {
    name: '@codeslage/site-kit',
    hooks: {
      'astro:config:setup': ({ updateConfig, injectRoute }) => {
        updateConfig({
          vite: { plugins: [configModule({ live, themeCss })], ssr: { noExternal: ['@codeslage/site-kit'] } },
          // Echte Angaben landen nie im Projekt, sondern nur im privaten Ordner
          ...(privateDir && { outDir: pathToFileURL(`${join(privateDir, 'build')}/`) }),
        });
        injectRoute({ pattern: '/theme.css', entrypoint: new URL('./theme-route.js', import.meta.url) });
      },
      'astro:build:done': async ({ dir }) => {
        if (privateDir) await copyPrivateImages(privateDir, dir);
        if (!live) await addNoindexHeader(dir);
      },
    },
  };
}
