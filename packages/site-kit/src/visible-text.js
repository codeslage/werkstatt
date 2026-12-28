// Leerraum, Steuer- und Formatzeichen (U+200B, U+00AD, U+FEFF …) zeigt kein Browser als Text.
const INVISIBLE = /[\p{White_Space}\p{Cc}\p{Cf}]/gu;

// Auch ohne Semikolon: Browser lesen `&#160` und `&nbsp` trotzdem als Referenz.
const CHARACTER_REFERENCE = /&(?:#x[0-9a-f]*|#[0-9]*|[a-z][a-z0-9]*);?/gi;
const READABLE = /[\p{L}\p{N}]/u;

/**
 * Prüft, ob ein Text nur aus Leerraum und unsichtbaren Zeichen besteht.
 * @param {string} value
 */
export function isBlank(value) {
  return value.replace(INVISIBLE, '') === '';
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
 * Prüft, ob ein Pflichttext einen Buchstaben oder eine Ziffer hat, und zwar außerhalb von Markup und
 * von allen Zeichenreferenzen. Referenzen werden nicht ausgewertet: Eine Tabelle wäre nie vollständig,
 * und ein echter Pflichttext besteht immer auch aus normalen Zeichen.
 * @param {string} html
 */
export function hasReadableText(html) {
  const text = tokenize(html)
    .map((token) => token.text)
    .join('')
    .replace(CHARACTER_REFERENCE, '');
  return READABLE.test(text);
}
