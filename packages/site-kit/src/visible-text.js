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

/** @param {string} html */
function withoutCode(html) {
  return html.replace(/<!--[\s\S]*?-->/g, ' ').replace(/<(script|style)\b[\s\S]*?<\/\1\s*>/gi, ' ');
}

// Start-Tag mit Namen und Attributen; Anführungszeichen dürfen ein `>` enthalten.
const START_TAG = /<([a-z][^\s/>]*)((?:"[^"]*"|'[^']*'|[^'">])*)>/gi;
const ATTRIBUTE_VALUE = /=\s*(?:"[^"]*"|'[^']*'|[^\s"'>]+)/g;
const HIDDEN_ATTRIBUTE = /(?:^|[\s/])hidden(?=[\s/]|$)/i;

/**
 * Prüft, ob Inhalt per `hidden` oder `<template>` vor Besuchern verborgen sein kann.
 * Nur Tags zählen: `hidden` im Text, in Werten oder in Namen wie `aria-hidden` löst nicht aus.
 * @param {string} html
 */
export function hasHiddenContent(html) {
  return [...withoutCode(html).matchAll(START_TAG)].some(
    ([, name = '', attributes = '']) =>
      name.toLowerCase() === 'template' || HIDDEN_ATTRIBUTE.test(attributes.replace(ATTRIBUTE_VALUE, '')),
  );
}

/**
 * Gibt den Text zurück, den ein Besucher sieht: ohne Kommentare, Skripte, Stile, Tags, Leerraum und unsichtbare Zeichen.
 * @param {string} html
 */
export function visibleText(html) {
  return withoutCode(html)
    .replace(/<[^>]*>/g, ' ')
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => decodeNumeric(hex, 16))
    .replace(/&#(\d+);/g, (_, dec) => decodeNumeric(dec, 10))
    .replace(/&([a-z][a-z0-9]*);/gi, (_, name) => decodeNamed(name))
    .replace(INVISIBLE, '');
}
