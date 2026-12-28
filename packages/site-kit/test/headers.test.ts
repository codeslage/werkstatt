// Ergänzt build-errors.test.ts um die Fälle, die dort nicht vorkommen: vorhandener /*-Block, fehlende Datei, Zeilenenden.
import { describe, expect, it } from 'vitest';
import { withNoindexHeader } from '../src/headers.js';

const NOINDEX = 'X-Robots-Tag: noindex';

describe('withNoindexHeader', () => {
  it('legt den Block /* an, wenn es keine _headers gibt', () => {
    expect(withNoindexHeader('')).toBe(`/*\n  ${NOINDEX}\n`);
  });

  it('hängt den Block an und behält eigene Einträge', () => {
    const own = '/_astro/*\n  Cache-Control: immutable\n';
    expect(withNoindexHeader(own)).toBe(`${own}\n/*\n  ${NOINDEX}\n`);
  });

  it('ergänzt einen vorhandenen /*-Block, statt einen zweiten anzulegen', () => {
    const own = '/*\n  X-Frame-Options: DENY\n\n/_astro/*\n  Cache-Control: immutable\n';
    const result = withNoindexHeader(own);
    expect(result).toBe(`/*\n  ${NOINDEX}\n  X-Frame-Options: DENY\n\n/_astro/*\n  Cache-Control: immutable\n`);
    expect(result.match(/^\/\*$/gm)).toHaveLength(1);
  });

  it('ändert nichts, wenn die Zeile schon im Block /* steht', () => {
    const own = `/*\n  x-robots-tag: noindex\n`;
    expect(withNoindexHeader(own)).toBe(own);
  });

  it('zählt die Zeile eines anderen Blocks nicht als Treffer', () => {
    const own = `/*\n  X-Frame-Options: DENY\n/privat/*\n  ${NOINDEX}\n`;
    expect(withNoindexHeader(own)).toContain(`/*\n  ${NOINDEX}\n  X-Frame-Options: DENY\n`);
  });

  it('behält Windows-Zeilenenden', () => {
    expect(withNoindexHeader('/*\r\n  A: b\r\n')).toBe(`/*\r\n  ${NOINDEX}\r\n  A: b\r\n`);
  });
});
