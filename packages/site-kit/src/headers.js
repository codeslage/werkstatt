const NOINDEX = 'X-Robots-Tag: noindex';

/**
 * Ergänzt `X-Robots-Tag: noindex` im Block `/*` einer `_headers`-Datei und lässt alles andere unverändert.
 * Die Zeile kommt direkt unter die Pfadzeile, so bleibt auch ein vorhandener Block samt Kommentaren heil.
 * @param {string} existing Inhalt von `public/_headers`, leer wenn es keine gibt
 * @returns {string}
 */
export function withNoindexHeader(existing) {
  const eol = existing.includes('\r\n') ? '\r\n' : '\n';
  const lines = existing.split(/\r?\n/);
  const start = lines.findIndex((line) => line.trim() === '/*');
  if (start === -1) {
    const base = existing.trimEnd();
    return `${base === '' ? '' : base + eol + eol}/*${eol}  ${NOINDEX}${eol}`;
  }
  const rest = lines.slice(start + 1);
  const nextPath = rest.findIndex((line) => !/^\s/.test(line) && line.trim() !== '');
  const block = nextPath === -1 ? rest : rest.slice(0, nextPath);
  if (block.some((line) => line.trim().toLowerCase() === NOINDEX.toLowerCase())) return existing;
  return [...lines.slice(0, start + 1), `  ${NOINDEX}`, ...rest].join(eol);
}
