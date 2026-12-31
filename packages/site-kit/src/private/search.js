import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const MIN_LENGTH = 4;
const SEPARATORS = String.raw`[\s\-/().]*`;

/**
 * @typedef {{ key: string, test: (lowerText: string) => boolean }} Matcher
 * @typedef {{ key: string, content: Buffer }} Image
 */

/**
 * Alle Texte einer Angabe mit ihrem Pfad (`kontakt.telefon`, `services.1.text`).
 * @param {unknown} value
 * @param {string} path
 * @returns {Generator<[string, string]>}
 */
function* texts(value, path) {
  if (typeof value === 'string') yield [path, value];
  else if (value !== null && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) yield* texts(child, path ? `${path}.${key}` : key);
  }
}

/**
 * @param {unknown} root
 * @param {string} path
 * @returns {unknown}
 */
function valueAt(root, path) {
  return path
    .split('.')
    .reduce(
      (node, key) => (node !== null && typeof node === 'object' ? /** @type {any} */ (node)[key] : undefined),
      root,
    );
}

/**
 * Eine Telefonnummer wird auch als `tel:`-Link, mit anderen Trennzeichen und mit `+49`, `0049` oder
 * `49` (wie in `wa.me`-Links) statt `0` gefunden.
 * @param {string} value
 * @returns {RegExp | undefined}
 */
function phonePattern(value) {
  const trimmed = value.trim().replace(/^tel:/i, '');
  if (!/^[+\d][\d\s\-/().]*$/.test(trimmed)) return undefined;
  const digits = trimmed.replace(/\D/g, '');
  const national = /^(?:\+|00)49/.test(trimmed) ? digits.replace(/^(?:00)?49/, '') : digits.replace(/^0/, '');
  if (national.length < 5) return undefined;
  return new RegExp(String.raw`(?<!\d)(?:\+?49|0049|0)${SEPARATORS}${[...national].join(SEPARATORS)}(?!\d)`);
}

/**
 * Gesucht wird, was in `angaben.json` steht, mindestens 4 Zeichen lang ist und im Beispiel
 * an derselben Stelle nicht steht.
 * @param {unknown} real
 * @param {unknown} example
 * @returns {Matcher[]}
 */
export function buildMatchers(real, example) {
  /** @type {Matcher[]} */
  const matchers = [];
  for (const [key, text] of texts(real, '')) {
    const value = text.trim();
    if (value.length < MIN_LENGTH || value === valueAt(example, key)) continue;
    const phone = phonePattern(value);
    const needle = value.toLowerCase();
    matchers.push({ key, test: (text) => text.includes(needle) || (phone?.test(text) ?? false) });
  }
  return matchers;
}

/**
 * @param {Matcher[]} matchers
 * @param {string} text
 * @returns {string[]} Angaben, die im Text vorkommen
 */
export function findKeys(matchers, text) {
  const lower = text.toLowerCase();
  return matchers.filter((matcher) => matcher.test(lower)).map((matcher) => matcher.key);
}

/**
 * @param {string} privateDir
 * @returns {Image[]}
 */
export function loadImages(privateDir) {
  const base = join(privateDir, 'bilder');
  /** @type {Image[]} */
  const images = [];
  let entries;
  try {
    entries = readdirSync(base, { recursive: true, encoding: 'utf8' });
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') return images;
    throw error;
  }
  for (const entry of entries) {
    if (statSync(join(base, entry)).isFile()) {
      images.push({ key: `bilder/${entry.split('\\').join('/')}`, content: readFileSync(join(base, entry)) });
    }
  }
  return images;
}
