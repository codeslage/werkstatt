import { execFileSync } from 'node:child_process';
import { parseNumberWord } from './number-words.ts';

interface NumberToken {
  raw: string;
  value: number;
  isWord: boolean;
}

// A dot followed by exactly three digits separates thousands (1.000), any other dot is a decimal point (2.5).
const DIGITS = String.raw`\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+(?:[,.]\d+)?`;
// Letters right after the digits do not hide the number: "5x", "24h", "3fach".
const TOKEN = new RegExp(String.raw`(?<!\d)(${DIGITS})|\p{L}+`, 'gu');
// "außer Acht lassen" is an idiom, not the number eight.
const IDIOM_BEFORE_EIGHT = /außer\s+$/i;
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

function toToken(match: RegExpExecArray, text: string): NumberToken | undefined {
  const [raw, digits] = match;
  if (digits !== undefined) return { raw: digits, value: parseDigits(digits), isWord: false };
  const value = parseNumberWord(raw);
  if (value === undefined) return undefined;
  if (value === 8 && IDIOM_BEFORE_EIGHT.test(text.slice(0, match.index))) return undefined;
  return { raw, value, isWord: true };
}

function tokenize(text: string): NumberToken[] {
  return [...text.matchAll(TOKEN)].flatMap((match) => toToken(match, text) ?? []);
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
  if (!Number.isFinite(expected)) {
    errors.push(`Rechnung nicht berechenbar: „${calculation}“`);
    return undefined;
  }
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
