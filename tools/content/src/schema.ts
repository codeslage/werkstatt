import type { FieldValue, Post } from './post.ts';

type Rule =
  | { kind: 'text'; required: boolean; check?: (value: string) => string | undefined }
  | { kind: 'list'; required: boolean; check?: (value: string[]) => string | undefined }
  | { kind: 'map'; required: boolean; check?: (value: Record<string, string>) => string | undefined };

const STATUS = new Set(['geplant', 'zurueckgezogen', 'veroeffentlicht']);
const ID = /^(\d{4}-\d{2}-\d{2})-[a-z0-9]+(?:-[a-z0-9]+)*$/;
const TIMESTAMP = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?(?:Z|[+-](\d{2}):(\d{2}))$/;
const SOURCE = /^werkstatt@[0-9a-f]{7,40}:[^\s:]+$/;
const TIMESTAMP_HINT = 'ist kein Zeitpunkt mit Zeitzone';

const WINDOW_START = 16 * 3600;
const WINDOW_END = (22 * 60 + 45) * 60;
const BERLIN = new Intl.DateTimeFormat('de-DE', {
  timeZone: 'Europe/Berlin',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

/** Gibt es den Tag im Kalender? (`Date` würde den 30. Februar still in den März schieben.) */
function isCalendarDate(year: number, month: number, day: number): boolean {
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

/** Zeitpunkt mit Zeitzone, den es wirklich gibt (Datum, Uhrzeit und Versatz im gültigen Bereich). */
function isTimestamp(value: string): boolean {
  const match = TIMESTAMP.exec(value);
  if (!match) return false;
  const [year, month, day, hour, minute, second, offsetHour, offsetMinute] = match
    .slice(1)
    .map((part) => Number(part ?? 0));
  const limits: [number | undefined, number][] = [
    [hour, 24],
    [minute, 60],
    [second, 60],
    [offsetHour, 24],
    [offsetMinute, 60],
  ];
  return isCalendarDate(year ?? 0, month ?? 0, day ?? 0) && limits.every(([part, limit]) => (part ?? 0) < limit);
}

/** Liegt der Zeitpunkt zwischen 16:00 und 22:45 Uhr deutscher Zeit (Sommer- und Winterzeit)? */
export function isInEveningWindow(date: Date): boolean {
  const parts = BERLIN.formatToParts(date);
  const part = (type: string): number => Number(parts.find((p) => p.type === type)?.value);
  const seconds = part('hour') * 3600 + part('minute') * 60 + part('second');
  return seconds >= WINDOW_START && seconds <= WINDOW_END;
}

function checkId(value: string): string | undefined {
  const date = ID.exec(value)?.[1]?.split('-').map(Number);
  const valid = date !== undefined && isCalendarDate(date[0] ?? 0, date[1] ?? 0, date[2] ?? 0);
  return valid ? undefined : `„${value}“ ist keine ID der Form JJJJ-MM-TT-name`;
}

function checkPublishAt(value: string): string | undefined {
  if (!isTimestamp(value)) return `${value} ${TIMESTAMP_HINT} (z. B. 2026-12-09T19:00:00+01:00)`;
  return isInEveningWindow(new Date(value))
    ? undefined
    : `${value} liegt außerhalb des Abendfensters 16:00–22:45 Uhr deutscher Zeit`;
}

function checkSources(values: string[]): string | undefined {
  const bad = values.find((value) => !SOURCE.test(value));
  if (bad !== undefined) return `„${bad}“ ist keine Quelle der Form werkstatt@<commit>:<pfad>`;
  return values.length === 0 ? 'mindestens eine Quelle nötig' : undefined;
}

// LinkedIn is not read automatically (AK-18), so it cannot serve as a source for a hook either.
const LINKEDIN_HOST = /(?:^|\.)(?:linkedin\.[a-z]+(?:\.[a-z]+)?|lnkd\.in|licdn\.com)$/i;
// The private repo is never a public source (G13).
const INTERNAL_REPO = /^\/+codeslage\/internal(?:\.git)?(?:\/|$)/i;
const GITHUB_HOST = /^(?:www\.)?github\.com$|^raw\.githubusercontent\.com$/i;

function checkHook(value: string): string | undefined {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return `„${value}“ ist keine öffentliche Adresse (https://…)`;
  }
  if (url.protocol !== 'https:') return `„${value}“ ist keine öffentliche Adresse (https://…)`;
  const host = url.hostname.replace(/\.$/, '');
  if (LINKEDIN_HOST.test(host)) return `LinkedIn wird nicht als Quelle gelesen (${value})`;
  if (GITHUB_HOST.test(host) && INTERNAL_REPO.test(url.pathname)) {
    return `„${value}“ zeigt auf das interne Repo`;
  }
  return undefined;
}

function checkPublished(map: Record<string, string>): string | undefined {
  const unknown = Object.keys(map).find((key) => key !== 'am' && key !== 'link');
  if (unknown !== undefined) return `unbekannter Schlüssel ${unknown}`;
  if (map['am'] === undefined) return 'am fehlt';
  if (map['link'] === undefined) return 'link fehlt';
  if (!isTimestamp(map['am'])) return `am ${TIMESTAMP_HINT}`;
  return /^https:\/\/\S+$/.test(map['link']) ? undefined : 'link ist keine https-Adresse';
}

const RULES: Record<string, Rule> = {
  id: { kind: 'text', required: true, check: checkId },
  kanal: { kind: 'text', required: true, check: (v) => (v === 'linkedin' ? undefined : `unbekannter Kanal „${v}“`) },
  format: { kind: 'text', required: true },
  publish_at: { kind: 'text', required: false, check: checkPublishAt },
  status: { kind: 'text', required: true, check: (v) => (STATUS.has(v) ? undefined : `unbekannter Status „${v}“`) },
  quellen: { kind: 'list', required: true, check: checkSources },
  rechnungen: { kind: 'list', required: false },
  interview: {
    kind: 'list',
    required: true,
    check: (v) => (v.length === 0 ? 'mindestens eine Aussage nötig' : undefined),
  },
  aufhaenger: { kind: 'text', required: false, check: checkHook },
  veroeffentlicht: { kind: 'map', required: false, check: checkPublished },
};

const KIND_NAMES: Record<Rule['kind'], string> = { text: 'Text', list: 'Liste', map: 'Zuordnung' };

type Check<T> = ((value: T) => string | undefined) | undefined;

function checkText(value: FieldValue, check: Check<string>): string | undefined {
  if (typeof value !== 'string') return `${KIND_NAMES.text} erwartet`;
  return value === '' ? 'darf nicht leer sein' : check?.(value);
}

function checkList(value: FieldValue, check: Check<string[]>): string | undefined {
  if (!Array.isArray(value)) return `${KIND_NAMES.list} erwartet`;
  return value.includes('') ? 'leerer Eintrag' : check?.(value);
}

/** Prüft einen vorhandenen Wert gegen seine Regel; Ergebnis: Problem ohne Feldnamen oder undefined. */
function checkValue(rule: Rule, value: FieldValue): string | undefined {
  switch (rule.kind) {
    case 'text':
      return checkText(value, rule.check);
    case 'list':
      return checkList(value, rule.check);
    case 'map':
      return isMap(value) ? rule.check?.(value) : `${KIND_NAMES.map} erwartet`;
  }
}

function isMap(value: FieldValue): value is Record<string, string> {
  return typeof value !== 'string' && !Array.isArray(value);
}

/** Prüft das Frontmatter eines Posts gegen das Schema; Ergebnis: Fehlermeldungen, leer = gültig. */
export function validatePost(fields: Record<string, FieldValue>): string[] {
  const errors = Object.keys(fields)
    .filter((key) => !Object.hasOwn(RULES, key))
    .map((key) => `Unbekanntes Feld: ${key}`);
  for (const [key, rule] of Object.entries(RULES)) {
    const value = fields[key];
    if (value === undefined) {
      if (rule.required) errors.push(`Pflichtfeld fehlt: ${key}`);
      continue;
    }
    const problem = checkValue(rule, value);
    if (problem !== undefined) errors.push(`${key}: ${problem}`);
  }
  return errors;
}

const MIN_STATEMENT_WORDS = 3;

function words(text: string): string[] {
  return text
    .normalize('NFC')
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
}

function statementError(statement: string, body: string): string | undefined {
  const marked = words(statement);
  if (marked.length < MIN_STATEMENT_WORDS) {
    return `interview: „${statement}“ ist keine Aussage (mindestens ${String(MIN_STATEMENT_WORDS)} Wörter)`;
  }
  // Whole words only: a fragment such as a single letter must not count as a statement.
  return body.includes(` ${marked.join(' ')} `) ? undefined : `interview: „${statement}“ steht nicht im Post`;
}

/** Every statement marked as coming from the interview must appear in the post text (AK-4). */
export function checkInterviewInText(post: Post): string[] {
  const interview = post.fields['interview'];
  if (!Array.isArray(interview)) return [];
  const body = ` ${words(post.body).join(' ')} `;
  return interview.flatMap((statement) => statementError(statement, body) ?? []);
}
