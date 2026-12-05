// German cardinal numbers written as one word, e.g. "fünfundzwanzig", "einhundertzwölf", "dreitausend".
const UNITS: Record<string, number> = {
  ein: 1,
  zwei: 2,
  drei: 3,
  vier: 4,
  fünf: 5,
  sechs: 6,
  sieben: 7,
  acht: 8,
  neun: 9,
};
const BELOW_TWENTY: Record<string, number> = {
  ...UNITS,
  eins: 1,
  zehn: 10,
  elf: 11,
  zwölf: 12,
  dreizehn: 13,
  vierzehn: 14,
  fünfzehn: 15,
  sechzehn: 16,
  siebzehn: 17,
  achtzehn: 18,
  neunzehn: 19,
};
const TENS: Record<string, number> = {
  zwanzig: 20,
  dreißig: 30,
  vierzig: 40,
  fünfzig: 50,
  sechzig: 60,
  siebzig: 70,
  achtzig: 80,
  neunzig: 90,
};
// "zweimal", "dreifach", "dreifache" carry the number as well.
const SUFFIX = /(?:mal|fach(?:em|en|er|es|e)?)$/;
// "ein", "eins", "einmal", "einfach" … are left out: in German they are mostly articles or idioms, not claims.
const ONE = new Set(['ein', 'eine', 'eins']);

function lookup(table: Record<string, number>, word: string): number | undefined {
  return Object.hasOwn(table, word) ? table[word] : undefined;
}

function parseBelowHundred(word: string): number | undefined {
  const direct = lookup(BELOW_TWENTY, word) ?? lookup(TENS, word);
  if (direct !== undefined) return direct;
  const [unit = '', tens = '', ...rest] = word.split('und');
  if (rest.length > 0) return undefined;
  const unitValue = lookup(UNITS, unit);
  const tensValue = lookup(TENS, tens);
  return unitValue === undefined || tensValue === undefined ? undefined : unitValue + tensValue;
}

/** Splits at `marker` ("hundert", "tausend"): `<factor><marker><rest>`, each part optional. */
function parseScaled(
  word: string,
  marker: string,
  scale: number,
  parseFactor: (part: string) => number | undefined,
  parseRest: (part: string) => number | undefined,
): number | undefined {
  const index = word.indexOf(marker);
  if (index < 0) return parseRest(word);
  const head = word.slice(0, index);
  const tail = word.slice(index + marker.length);
  const factor = head === '' ? 1 : parseFactor(head);
  const rest = tail === '' ? 0 : parseRest(tail);
  return factor === undefined || rest === undefined ? undefined : factor * scale + rest;
}

function parseBelowThousand(word: string): number | undefined {
  return parseScaled(word, 'hundert', 100, (head) => lookup(UNITS, head), parseBelowHundred);
}

/** Returns the value of a German number word, or `undefined` if the word is no number (or just "ein"). */
export function parseNumberWord(word: string): number | undefined {
  const stem = word.toLowerCase().replace(SUFFIX, '');
  if (stem === '' || ONE.has(stem)) return undefined;
  return parseScaled(stem, 'tausend', 1000, parseBelowThousand, parseBelowThousand);
}
