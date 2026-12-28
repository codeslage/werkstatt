// cspell:ignore apos ensp emsp thinsp hairsp zwnj zerowidthspace
// Zeichenreferenzen, die Leerraum oder Unsichtbares ergeben, dazu die Zeichen des Markups.
// Jede andere benannte Referenz bleibt bewusst sichtbarer Text: Eine vollständige Tabelle wäre unnötiger Code.
const NAMED = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  ensp: ' ',
  emsp: ' ',
  thinsp: ' ',
  hairsp: ' ',
  shy: '­',
  zwj: '‍',
  zwnj: '‌',
  lrm: '‎',
  rlm: '‏',
  nobreak: '⁠',
  zerowidthspace: '​',
  newline: '\n',
  tab: '\t',
};

// Leerraum, Steuer- und Formatzeichen (U+200B, U+00AD, U+FEFF …) zeigt kein Browser als Text.
const INVISIBLE = /[\p{White_Space}\p{Cc}\p{Cf}]/gu;

/**
 * Prüft, ob ein Text nur aus Leerraum und unsichtbaren Zeichen besteht.
 * @param {string} value
 */
export function isBlank(value) {
  return value.replace(INVISIBLE, '') === '';
}

/** @param {string} name */
function decodeNamed(name) {
  return NAMED[/** @type {keyof typeof NAMED} */ (name.toLowerCase())] ?? '?';
}

/**
 * @param {string} digits
 * @param {number} radix
 */
function decodeNumeric(digits, radix) {
  const code = Number.parseInt(digits, radix);
  // Unzulässige Werte zeigt der Browser als Ersatzzeichen, also als sichtbaren Text.
  return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : '�';
}

// Ein Durchlauf von links nach rechts: Kommentar, anderes Markup, Start-Tag oder End-Tag.
// Anführungszeichen in Werten dürfen `>` und `<!--` enthalten. Ein `<` ohne Tag dahinter bleibt Text.
const MARKUP =
  /<!--[\s\S]*?(?:-->|$)|<[!?][^>]*>|<(?<name>[a-z][^\s/>]*)(?<attributes>(?:"[^"]*"|'[^']*'|[^'">])*)>|<\/[a-z][^>]*>/gi;
const RAW_TEXT_ELEMENTS = new Set(['script', 'style']);
const ATTRIBUTE_VALUE = /=\s*(?:"[^"]*"|'[^']*'|[^\s"'>]+)/g;
const HIDDEN_ATTRIBUTE = /(?:^|[\s/])hidden(?=[\s/]|$)/i;

/**
 * Zerlegt HTML in Text und Tags. Markup wird zu Leerraum, der Inhalt von script und style entfällt.
 * @param {string} html
 */
function tokenize(html) {
  const pattern = new RegExp(MARKUP);
  const tokens = [];
  let position = 0;
  for (let match = pattern.exec(html); match; match = pattern.exec(html)) {
    const name = (match.groups?.name ?? '').toLowerCase();
    tokens.push({ text: `${html.slice(position, match.index)} `, name, attributes: match.groups?.attributes ?? '' });
    position = pattern.lastIndex;
    if (RAW_TEXT_ELEMENTS.has(name)) {
      const close = new RegExp(`</${name}\\s*>`, 'gi');
      close.lastIndex = position;
      position = close.exec(html) ? close.lastIndex : html.length;
      pattern.lastIndex = position;
    }
  }
  tokens.push({ text: html.slice(position), name: '', attributes: '' });
  return tokens;
}

/**
 * Prüft, ob Inhalt per `hidden` oder `<template>` vor Besuchern verborgen sein kann.
 * Nur Tags zählen: `hidden` im Text, in Werten oder in Namen wie `aria-hidden` löst nicht aus.
 * @param {string} html
 */
export function hasHiddenContent(html) {
  return tokenize(html).some(
    ({ name, attributes }) => name === 'template' || HIDDEN_ATTRIBUTE.test(attributes.replace(ATTRIBUTE_VALUE, '')),
  );
}

/**
 * Gibt den Text zurück, den ein Besucher sieht: ohne Kommentare, Skripte, Stile, Tags, Leerraum und unsichtbare Zeichen.
 * @param {string} html
 */
export function visibleText(html) {
  return tokenize(html)
    .map(({ text }) => text)
    .join('')
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => decodeNumeric(hex, 16))
    .replace(/&#(\d+);/g, (_, dec) => decodeNumeric(dec, 10))
    .replace(/&([a-z][a-z0-9]*);/gi, (_, name) => decodeNamed(name))
    .replace(INVISIBLE, '');
}
