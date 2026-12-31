import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const MIN_LENGTH = 4;
const MIN_PHONE_LENGTH = 7;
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
 * Nummer ohne Vorwahl des Landes und ohne führende 0. `49` ohne Plus zählt nur bei der Länge einer Telefonnummer.
 * @param {string} phone
 * @returns {string}
 */
function nationalDigits(phone) {
  const compact = phone.replace(/[^\d+]/g, '');
  const digits = compact.replace(/\D/g, '');
  if (/^(?:\+|00)49/.test(compact)) return digits.replace(/^(?:00)?49/, '');
  if (digits.startsWith('49') && digits.length >= MIN_PHONE_LENGTH + 2) return digits.slice(2);
  return digits.replace(/^0/, '');
}

/**
 * Eine Telefonnummer wird auch als `tel:`-Link, mit anderen Trennzeichen und mit `+49` oder `0049` statt `0` gefunden,
 * dazu mit `49` ohne Plus und ohne Trennzeichen wie in `wa.me`-Links. Diese Form gilt nicht für kurze Ziffernfolgen
 * wie Postleitzahlen.
 * @param {string} value
 * @returns {RegExp | undefined}
 */
function phonePattern(value) {
  const trimmed = value.trim().replace(/^tel:/i, '');
  if (!/^[+\d][\d\s\-/().]*$/.test(trimmed)) return undefined;
  const national = nationalDigits(trimmed);
  if (national.length < 5) return undefined;
  const spaced = String.raw`(?:\+49|0049|0)${SEPARATORS}${[...national].join(SEPARATORS)}`;
  const forms = national.length >= MIN_PHONE_LENGTH ? `(?:${spaced}|49${national})` : spaced;
  return new RegExp(String.raw`(?<!\d)${forms}(?!\d)`);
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
