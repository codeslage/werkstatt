/** Prüfbare Regeln des Styleguides (JSON-Block in `styleguide.md`, Plan „Styleguide-Regeln“). */
export interface StyleRules {
  minZeichen: number;
  maxZeichen: number;
  sprache: 'de';
  maxHashtags: number;
  maxEmojis: number;
  verboten: string[];
  anlassKriterien: string[];
}

const JSON_BLOCK = /^```json\n([\s\S]*?)\n```$/gm;
const COUNTS = ['minZeichen', 'maxZeichen', 'maxHashtags', 'maxEmojis'] as const;
const LISTS = ['verboten', 'anlassKriterien'] as const;
const KNOWN = new Set<string>([...COUNTS, ...LISTS, 'sprache']);

// Ein Hashtag steht am Anfang oder nach Leerraum und beginnt mit einem Buchstaben (nicht `#1`, nicht in Adressen).
const HASHTAG = /(?<=^|\s)#\p{L}[\p{L}\p{N}_]*/gu;
// Ein sichtbares Zeichen gilt als Emoji, wenn es bunt dargestellt wird (auch Flaggen und Ziffern-Emojis).
const EMOJI = /\p{Emoji_Presentation}|\uFE0F|\u20E3|\p{Regional_Indicator}/u;
const GRAPHEMES = new Intl.Segmenter('de', { granularity: 'grapheme' });
const WORD = /\p{L}+/gu;
// Häufige Funktionswörter; ein deutscher Text enthält mehr deutsche als englische.
const GERMAN = new Set([
  'der',
  'die',
  'das',
  'und',
  'ist',
  'nicht',
  'ich',
  'ein',
  'eine',
  'mit',
  'zu',
  'auf',
  'für',
  'wir',
  'du',
  'den',
  'dem',
  'warum',
  'statt',
  'auch',
]);
const ENGLISH = new Set([
  'the',
  'and',
  'is',
  'not',
  'a',
  'an',
  'with',
  'to',
  'on',
  'for',
  'we',
  'you',
  'of',
  'this',
  'why',
  'instead',
  'will',
]);

function readBlock(markdown: string): Record<string, unknown> {
  const blocks = [...markdown.matchAll(JSON_BLOCK)];
  if (blocks.length === 0) throw new Error('Styleguide: JSON-Block mit den Regeln fehlt');
  if (blocks.length > 1) throw new Error('Styleguide: genau ein JSON-Block erwartet');
  let parsed: unknown;
  try {
    parsed = JSON.parse(blocks[0]?.[1] ?? '');
  } catch (error) {
    throw new Error(`Styleguide: JSON-Block nicht lesbar (${error instanceof Error ? error.message : String(error)})`, {
      cause: error,
    });
  }
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    throw new Error('Styleguide: JSON-Block muss ein Objekt sein');
  }
  return parsed as Record<string, unknown>;
}

const isCount = (value: unknown): boolean => Number.isInteger(value) && (value as number) >= 0;
const isTextList = (value: unknown): boolean =>
  Array.isArray(value) && value.length > 0 && value.every((item) => typeof item === 'string' && item.trim() !== '');

function shapeErrors(raw: Record<string, unknown>): string[] {
  const unknown = Object.keys(raw)
    .filter((key) => !KNOWN.has(key))
    .map((key) => `Unbekannte Regel: ${key}`);
  const missing = [...KNOWN].filter((key) => !(key in raw)).map((key) => `Regel fehlt: ${key}`);
  return [...unknown, ...missing];
}

function valueErrors(raw: Record<string, unknown>): string[] {
  const present = <K extends string>(keys: readonly K[]): K[] => keys.filter((key) => key in raw);
  const errors = [
    ...present(COUNTS)
      .filter((key) => !isCount(raw[key]))
      .map((key) => `${key}: ganze Zahl ≥ 0 erwartet`),
    ...present(LISTS)
      .filter((key) => !isTextList(raw[key]))
      .map((key) => `${key}: nicht leere Liste von Texten erwartet`),
  ];
  if ('sprache' in raw && raw['sprache'] !== 'de') errors.push('sprache: nur "de" vorgesehen');
  if (Number(raw['minZeichen']) > Number(raw['maxZeichen'])) errors.push('minZeichen: größer als maxZeichen');
  return errors;
}

/** Liest und prüft die Regeln aus dem Styleguide; Ungültiges wird abgelehnt (Artikel VII). */
export function parseStyleRules(markdown: string): StyleRules {
  const raw = readBlock(markdown);
  const errors = [...shapeErrors(raw), ...valueErrors(raw)];
  if (errors.length > 0) throw new Error(`Styleguide: ${errors.join('; ')}`);
  return raw as unknown as StyleRules;
}

function countEmojis(text: string): number {
  return [...GRAPHEMES.segment(text)].filter(({ segment }) => EMOJI.test(segment)).length;
}

const normalizeSpace = (text: string): string => text.replace(/\s+/g, ' ').toLowerCase();
const escapeRegExp = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Kommt die Floskel als ganze Wortfolge vor (Leerraum vereinheitlicht, Groß-/Kleinschreibung egal)? */
function containsPhrase(text: string, phrase: string): boolean {
  const pattern = new RegExp(`(?<![\\p{L}\\p{N}])${escapeRegExp(normalizeSpace(phrase))}(?![\\p{L}\\p{N}])`, 'u');
  return pattern.test(normalizeSpace(text));
}

/** Nicht deutsch ist ein Text erst, wenn englische Funktionswörter überwiegen. */
function isGerman(text: string): boolean {
  const words = text.toLowerCase().match(WORD) ?? [];
  const german = words.filter((word) => GERMAN.has(word)).length;
  const english = words.filter((word) => ENGLISH.has(word)).length;
  return german >= english;
}

/** Prüft den Text eines Posts gegen die Regeln; Ergebnis: Verstöße, leer = gültig. */
export function checkStyle(text: string, rules: StyleRules): string[] {
  const length = [...text.trim()].length;
  const hashtags = text.match(HASHTAG)?.length ?? 0;
  const emojis = countEmojis(text);
  const checks: [boolean, string][] = [
    [length < rules.minZeichen, `Länge: ${length} Zeichen, mindestens ${rules.minZeichen}`],
    [length > rules.maxZeichen, `Länge: ${length} Zeichen, höchstens ${rules.maxZeichen}`],
    [hashtags > rules.maxHashtags, `Hashtags: ${hashtags}, höchstens ${rules.maxHashtags}`],
    [emojis > rules.maxEmojis, `Emojis: ${emojis}, höchstens ${rules.maxEmojis}`],
    ...rules.verboten.map((phrase): [boolean, string] => [
      containsPhrase(text, phrase),
      `Verbotene Floskel: „${phrase}“`,
    ]),
    [!isGerman(text), 'Sprache: Text ist nicht auf Deutsch'],
  ];
  return checks.filter(([failed]) => failed).map(([, error]) => error);
}
