/** Wert eines Frontmatter-Felds: Text, Liste von Texten oder flache Zuordnung. */
export type FieldValue = string | string[] | Record<string, string>;

export interface Post {
  fields: Record<string, FieldValue>;
  body: string;
}

const FRONTMATTER = /^---\n([\s\S]*?)\n---\n\n?([\s\S]*)$/;
const KEY_LINE = /^([a-z_]+):(?:\s+(.*))?$/;
const LIST_ITEM = /^ {2}- (.*)$/;

/** Ein Anführungszeichen öffnet nur am Anfang eines Werts (nicht in „geht's“). */
const QUOTE_OPENS_AFTER = new Set([undefined, ' ', '{', ',']);

/** Entfernt einen Kommentar (` # …`), aber nicht innerhalb von Anführungszeichen. */
function stripComment(raw: string): string {
  let quote = '';
  for (let i = 0; i < raw.length; i++) {
    const char = raw[i];
    if (quote !== '') {
      if (char === quote) quote = '';
    } else if ((char === "'" || char === '"') && QUOTE_OPENS_AFTER.has(raw[i - 1])) {
      quote = char;
    } else if (char === '#' && (i === 0 || raw[i - 1] === ' ')) {
      return raw.slice(0, i).trimEnd();
    }
  }
  return raw.trimEnd();
}

function unquote(raw: string, lineNo: number): string {
  const value = stripComment(raw).trim();
  const quote = value[0];
  if (quote !== "'" && quote !== '"') return value;
  const inner = value.slice(1, -1);
  if (value.length < 2 || !value.endsWith(quote) || inner.includes(quote)) {
    throw new Error(`Zeile ${lineNo}: Anführungszeichen nicht geschlossen oder Escape (nicht unterstützt)`);
  }
  return inner;
}

/** `{ am: …, link: … }` – nur flach, Werte ohne Kommas, jeder Schlüssel einmal. */
function parseInlineMap(value: string, lineNo: number): Record<string, string> {
  // Ohne Prototyp, damit `__proto__` ein gewöhnlicher (und damit unbekannter) Schlüssel ist.
  const map: Record<string, string> = Object.create(null) as Record<string, string>;
  for (const part of value.slice(1, -1).split(',')) {
    const match = /^\s*([a-z_]+):\s*(.*?)\s*$/.exec(part);
    if (!match?.[1]) throw new Error(`Zeile ${lineNo}: Zuordnung nicht lesbar`);
    if (Object.hasOwn(map, match[1])) throw new Error(`Zeile ${lineNo}: Schlüssel ${match[1]} doppelt`);
    map[match[1]] = unquote(match[2] ?? '', lineNo);
  }
  return map;
}

function parseValue(value: string, lineNo: number): FieldValue {
  if (value === '') return [];
  if (value.startsWith('{') && value.endsWith('}')) return parseInlineMap(value, lineNo);
  return unquote(value, lineNo);
}

/**
 * Liest eine Post-Datei: Frontmatter (Teilmenge von YAML: `feld: wert`, Listen mit `  - `,
 * `{ a: b }`) und Text. Was nicht in diese Teilmenge passt, wird abgelehnt, nicht geraten.
 */
export function parsePost(text: string): Post {
  const match = FRONTMATTER.exec(text);
  if (!match) throw new Error('Frontmatter fehlt (Datei beginnt nicht mit ---)');
  const fields: Record<string, FieldValue> = Object.create(null) as Record<string, FieldValue>;
  let openList: string[] | undefined;
  (match[1] ?? '').split('\n').forEach((line, index) => {
    const lineNo = index + 2;
    const item = LIST_ITEM.exec(line);
    if (item && openList) {
      openList.push(unquote(item[1] ?? '', lineNo));
      return;
    }
    const keyLine = KEY_LINE.exec(line);
    if (!keyLine?.[1]) throw new Error(`Zeile ${lineNo}: nicht lesbar: „${line}“`);
    if (Object.hasOwn(fields, keyLine[1])) throw new Error(`Zeile ${lineNo}: Feld ${keyLine[1]} doppelt`);
    const value = parseValue(stripComment(keyLine[2] ?? '').trim(), lineNo);
    fields[keyLine[1]] = value;
    openList = Array.isArray(value) ? value : undefined;
  });
  return { fields, body: match[2] ?? '' };
}
