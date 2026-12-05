import { execFileSync } from 'node:child_process';

interface NumberToken {
  raw: string;
  value: number;
  isWord: boolean;
}

// "ein", "eine" … are left out on purpose: in German they are mostly articles, not numbers.
const NUMBER_WORDS: Record<string, number> = {
  zwei: 2,
  drei: 3,
  vier: 4,
  fünf: 5,
  sechs: 6,
  sieben: 7,
  acht: 8,
  neun: 9,
  zehn: 10,
  elf: 11,
  zwölf: 12,
  zwanzig: 20,
  dreißig: 30,
  vierzig: 40,
  fünfzig: 50,
  sechzig: 60,
  siebzig: 70,
  achtzig: 80,
  neunzig: 90,
  hundert: 100,
  tausend: 1000,
};

// A dot followed by exactly three digits separates thousands (1.000), any other dot is a decimal point (2.5).
const DIGITS = String.raw`\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+(?:[,.]\d+)?`;
const WORDS = Object.keys(NUMBER_WORDS).join('|');
const TOKEN = new RegExp(String.raw`(?<![\p{L}\d])(?:(${DIGITS})|(${WORDS}))(?![\p{L}\d])`, 'giu');
const UNIT = String.raw`(?:\s*[\p{L}%€]+)?`;
const CALCULATION = new RegExp(
  String.raw`^(${DIGITS})${UNIT}\s*(von|[-−+*×/:])\s*(${DIGITS})${UNIT}\s*=\s*(${DIGITS})(${UNIT})$`,
  'u',
);
const SOURCE_REF = /^werkstatt@([0-9a-f]{7,40}):([^\s:]+)$/;
const EPSILON = 1e-9;

function parseDigits(raw: string): number {
  const normalized = /\.\d{3}(?:,|$)/.test(raw) ? raw.replaceAll('.', '') : raw;
  return Number(normalized.replace(',', '.'));
}

function tokenize(text: string): NumberToken[] {
  return [...text.matchAll(TOKEN)].map(([raw, digits]) =>
    digits === undefined
      ? { raw, value: NUMBER_WORDS[raw.toLowerCase()] ?? Number.NaN, isWord: true }
      : { raw, value: parseDigits(digits), isWord: false },
  );
}

export function extractNumbers(text: string): number[] {
  return tokenize(text).map((token) => token.value);
}

function isBacked(value: number, evidence: number[]): boolean {
  return evidence.some((known) => Math.abs(known - value) < EPSILON);
}

function compute(left: number, operator: string, right: number): number {
  switch (operator) {
    case 'von':
      return (left / right) * 100;
    case '+':
      return left + right;
    case '-':
    case '−':
      return left - right;
    case '*':
    case '×':
      return left * right;
    default:
      return left / right;
  }
}

function decimalsOf(raw: string): number {
  return raw.split(',')[1]?.length ?? 0;
}

function formatGerman(value: number, decimals: number): string {
  return value.toFixed(decimals).replace('.', ',');
}

/** Checks one entry of `rechnungen`; returns its result if the inputs are backed and the result is right. */
function checkCalculation(calculation: string, evidence: number[], errors: string[]): number | undefined {
  const match = CALCULATION.exec(calculation.trim());
  if (match === null) {
    errors.push(`Rechnung nicht lesbar: „${calculation}“`);
    return undefined;
  }
  const [, leftRaw = '', operator = '', rightRaw = '', resultRaw = '', resultUnit = ''] = match;
  const unbacked = [leftRaw, rightRaw].filter((raw) => !isBacked(parseDigits(raw), evidence));
  if (unbacked.length > 0) {
    errors.push(`Rechnung „${calculation}“: Eingabe ohne Beleg: ${unbacked.join(', ')}`);
    return undefined;
  }
  const decimals = decimalsOf(resultRaw);
  const expected = compute(parseDigits(leftRaw), operator, parseDigits(rightRaw));
  const result = parseDigits(resultRaw);
  if (Math.abs(expected - result) > 0.5 * 10 ** -decimals + EPSILON) {
    errors.push(`Rechnung falsch: „${calculation}“ ergibt ${formatGerman(expected, decimals)}${resultUnit}`);
    return undefined;
  }
  return result;
}

/**
 * Every number in the post must appear in a source or be the result of a checked calculation (AK-2).
 * Calculations may use the results of earlier calculations as inputs.
 */
export function checkNumbers(text: string, sources: string[], calculations: string[]): string[] {
  const errors: string[] = [];
  const evidence = sources.flatMap(extractNumbers);
  for (const calculation of calculations) {
    const result = checkCalculation(calculation, evidence, errors);
    if (result !== undefined) evidence.push(result);
  }
  const reported = new Set<string>();
  for (const token of tokenize(text)) {
    if (isBacked(token.value, evidence)) continue;
    const label = token.isWord ? `${token.raw} (${String(token.value)})` : token.raw;
    if (!reported.has(label)) errors.push(`Zahl ohne Beleg: ${label}`);
    reported.add(label);
  }
  return errors;
}

/** Reads `werkstatt@<sha>:<path>` entries from the given werkstatt checkout via `git show`. */
export function readSources(repo: string, refs: string[]): string[] {
  return refs.map((ref) => {
    const match = SOURCE_REF.exec(ref);
    try {
      if (match === null) throw new Error('keine Quelle der Form werkstatt@<sha>:<pfad>');
      return execFileSync('git', ['-C', repo, 'show', `${match[1] ?? ''}:${match[2] ?? ''}`], {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'pipe'],
      });
    } catch (error) {
      throw new Error(`Quelle nicht lesbar: ${ref}`, { cause: error });
    }
  });
}
