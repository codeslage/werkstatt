import type { FieldValue } from './post.ts';

type Kind = 'text' | 'list' | 'map';

interface FieldRule {
  kind: Kind;
  required: boolean;
  check?: (value: never) => string | undefined;
}

const STATUS = new Set(['geplant', 'zurueckgezogen', 'veroeffentlicht']);
const ID = /^\d{4}-\d{2}-\d{2}-[a-z0-9]+(?:-[a-z0-9]+)*$/;
const TIMESTAMP = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?(?:Z|[+-]\d{2}:\d{2})$/;
const SOURCE = /^werkstatt@[0-9a-f]{7,40}:[^\s:]+$/;

const WINDOW_START = 16 * 60;
const WINDOW_END = 22 * 60 + 45;
const BERLIN = new Intl.DateTimeFormat('de-DE', {
  timeZone: 'Europe/Berlin',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

/** Liegt der Zeitpunkt zwischen 16:00 und 22:45 Uhr deutscher Zeit (Sommer- und Winterzeit)? */
export function isInEveningWindow(date: Date): boolean {
  const parts = BERLIN.formatToParts(date);
  const minutes =
    Number(parts.find((p) => p.type === 'hour')?.value) * 60 + Number(parts.find((p) => p.type === 'minute')?.value);
  return minutes >= WINDOW_START && minutes <= WINDOW_END;
}

function checkPublishAt(value: string): string | undefined {
  if (!TIMESTAMP.test(value) || Number.isNaN(Date.parse(value))) {
    return `${value} ist kein Zeitpunkt mit Zeitzone (z. B. 2026-12-09T19:00:00+01:00)`;
  }
  return isInEveningWindow(new Date(value))
    ? undefined
    : `${value} liegt außerhalb des Abendfensters 16:00–22:45 Uhr deutscher Zeit`;
}

function checkSources(values: string[]): string | undefined {
  const bad = values.find((value) => !SOURCE.test(value));
  if (bad !== undefined) return `„${bad}“ ist keine Quelle der Form werkstatt@<commit>:<pfad>`;
  return values.length === 0 ? 'mindestens eine Quelle nötig' : undefined;
}

const RULES: Record<string, FieldRule> = {
  id: {
    kind: 'text',
    required: true,
    check: (v: string) => (ID.test(v) ? undefined : `„${v}“ ist keine ID der Form JJJJ-MM-TT-name`),
  },
  kanal: {
    kind: 'text',
    required: true,
    check: (v: string) => (v === 'linkedin' ? undefined : `unbekannter Kanal „${v}“`),
  },
  format: { kind: 'text', required: true },
  publish_at: { kind: 'text', required: false, check: checkPublishAt },
  status: {
    kind: 'text',
    required: true,
    check: (v: string) => (STATUS.has(v) ? undefined : `unbekannter Status „${v}“`),
  },
  quellen: { kind: 'list', required: true, check: checkSources },
  rechnungen: { kind: 'list', required: false },
  interview: { kind: 'list', required: false },
  aufhaenger: { kind: 'text', required: false },
  veroeffentlicht: { kind: 'map', required: false },
};

const KIND_NAMES: Record<Kind, string> = { text: 'Text', list: 'Liste', map: 'Zuordnung' };

function kindOf(value: FieldValue): Kind {
  if (Array.isArray(value)) return 'list';
  return typeof value === 'string' ? 'text' : 'map';
}

/** Prüft das Frontmatter eines Posts gegen das Schema; Ergebnis: Fehlermeldungen, leer = gültig. */
export function validatePost(fields: Record<string, FieldValue>): string[] {
  const errors = Object.keys(fields)
    .filter((key) => !(key in RULES))
    .map((key) => `Unbekanntes Feld: ${key}`);
  for (const [key, rule] of Object.entries(RULES)) {
    const value = fields[key];
    if (value === undefined) {
      if (rule.required) errors.push(`Pflichtfeld fehlt: ${key}`);
      continue;
    }
    const kind = kindOf(value);
    if (kind !== rule.kind) {
      errors.push(`${key}: ${KIND_NAMES[rule.kind]} erwartet`);
      continue;
    }
    if (kind === 'text' && value === '') {
      errors.push(`${key}: darf nicht leer sein`);
      continue;
    }
    const problem = rule.check?.(value as never);
    if (problem !== undefined) errors.push(`${key}: ${problem}`);
  }
  return errors;
}
