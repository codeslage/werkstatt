// Plan 05, T-36 (AK-7, AK-12): Welche Pfade einen Lauf in platform auslösen. Doku wie in `cwk collect`
// (tools/cwk/src/collect.ts): Ordner docs/ und specs/, README.md als Startseite, cwk.json mit der Sichtbarkeit.

const DOC_DIRS = ['docs/', 'specs/'];
const DOC_FILES = ['README.md', 'cwk.json'];
const MANIFEST = 'cwk/manifest.json';

/** @param {string[]} paths */
export function docsChanged(paths) {
  return paths.some((path) => DOC_FILES.includes(path) || DOC_DIRS.some((dir) => path.startsWith(dir)));
}

/**
 * Nur für werkstatt: Quellen der CWK-Dateien laut Manifest oder das Manifest selbst.
 * @param {string[]} paths
 * @param {string[]} manifestSources
 */
export function cwkChanged(paths, manifestSources) {
  return paths.some((path) => path === MANIFEST || manifestSources.includes(path));
}
