// Regex word stems below are no words of their own: cspell:ignore verdopp halbier wöchig monatig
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
const INFLECTION = '(?:e|em|en|er|es)?';
// Words that carry a cardinal as their stem: "zweimal", "dreifache", "dreiwöchiger", "zwanzigjährige".
const SUFFIX = new RegExp(`(?:mal(?:ig)?|fach|tägig|wöchig|stündig|jährig|monatig|minütig)${INFLECTION}$`);
// "verdreifacht", "vervierfachen", "Verdreifachung"
const MULTIPLIED = new RegExp(`^ver(.+)fach(?:t${INFLECTION}|en|ung)$`);
const SPECIAL: [RegExp, number][] = [
  [new RegExp(`^doppelt${INFLECTION}$`), 2],
  [new RegExp(`^verdopp(?:el|l)(?:t${INFLECTION}|n|ung)$`), 2],
  [new RegExp(`^(?:halb${INFLECTION}|hälfte|halbier(?:t${INFLECTION}|en|ung))$`), 0.5],
  [/^anderthalb$/, 1.5],
];
const FRACTIONS: Record<string, number> = {
  drittel: 3,
  viertel: 4,
  fünftel: 5,
  sechstel: 6,
  siebtel: 7,
  achtel: 8,
  neuntel: 9,
  zehntel: 10,
  hundertstel: 100,
  tausendstel: 1000,
};
// Genitive forms: "binnen zweier Wochen".
const GENITIVE: Record<string, number> = { zweier: 2, dreier: 3 };
// "zweieinhalb", "eineinhalb"
const AND_A_HALF = /^(.+)einhalb$/;
// Ordinals whose stem is not the cardinal plus "t" / "st".
const IRREGULAR_ORDINALS: Record<string, number> = { dritt: 3, siebt: 7, acht: 8 };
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

function parseCardinal(stem: string): number | undefined {
  if (stem === '' || ONE.has(stem)) return undefined;
  return lookup(GENITIVE, stem) ?? parseScaled(stem, 'tausend', 1000, parseBelowThousand, parseBelowThousand);
}

function parseFraction(word: string): number | undefined {
  const denominator = lookup(FRACTIONS, word.replace(/n$/, ''));
  return denominator === undefined ? undefined : 1 / denominator;
}

/** Returns the value of a German number word, or `undefined` if the word is no number (or just "ein"). */
export function parseNumberWord(word: string): number | undefined {
  // "DREISSIG" is how "dreißig" is written in capitals or without ß.
  const lower = word.toLowerCase().replaceAll('ss', 'ß');
  const special = SPECIAL.find(([pattern]) => pattern.test(lower));
  if (special !== undefined) return special[1];
  const andAHalf = AND_A_HALF.exec(lower)?.[1];
  if (andAHalf !== undefined) {
    const whole = andAHalf === 'ein' ? 1 : parseCardinal(andAHalf);
    return whole === undefined ? undefined : whole + 0.5;
  }
  const multiplied = MULTIPLIED.exec(lower);
  if (multiplied !== null) return parseCardinal(multiplied[1] ?? '');
  return parseFraction(lower) ?? parseCardinal(lower.replace(SUFFIX, ''));
}

/**
 * Returns the value of a German ordinal ("dritten", "zwanzigste"); "erste" is left out because
 * "zum ersten Mal" is no claim about a count.
 */
export function parseOrdinal(word: string): number | undefined {
  const stem = word.toLowerCase().replace(/(?:e|em|en|er|es)$/, '');
  const irregular = lookup(IRREGULAR_ORDINALS, stem);
  if (irregular !== undefined) return irregular;
  if (!stem.endsWith('t')) return undefined;
  // "sechste" is "sechs" + "te", "zwanzigste" is "zwanzig" + "ste".
  return parseCardinal(stem.slice(0, -1)) ?? (stem.endsWith('st') ? parseCardinal(stem.slice(0, -2)) : undefined);
}
