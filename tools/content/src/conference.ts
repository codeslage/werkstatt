// Fixed skeleton of the editorial conference protocol (AK-5): round 1 rated independently,
// at most two revision rounds (rounds 2 and 3), a veto only for the Party-Pooper, and one of three results.

interface Section {
  title: string;
  fields: Record<string, string>;
  roles: Map<string, Record<string, string>>;
}

const CRITICS: Record<string, Set<string>> = {
  'Party-Pooper': new Set(['ok', 'veto']),
  Prüfer: new Set(['ok', 'befunde']),
};
const RESULTS = new Set(['entwurf', 'kein-post', 'frage']);
const ROUND = /^Runde (\d+)$/;
const FIELD = /^([\p{L}-]+):[ \t]*(.*)$/u;
const MAX_ROUND = 3;
// Known fields per level; anything else is reported, so that e.g. a stray "Urteil: veto" is never ignored.
const ROLE_FIELDS: Record<string, string[]> = {
  Ghostwriter: ['Antwort'],
  'Party-Pooper': ['Urteil', 'Begründung'],
  Prüfer: ['Urteil', 'Begründung'],
};
const ROUND_FIELDS = ['Unabhängig'];
const RESULT_FIELDS = ['Ergebnis', 'Begründung'];

function unknownFields(label: string, fields: Record<string, string>, allowed: string[]): string[] {
  return Object.keys(fields)
    .filter((key) => !allowed.includes(key))
    .map((key) => `${label}: unbekanntes Feld ${key}`);
}

function emptyFields(): Record<string, string> {
  return Object.create(null) as Record<string, string>;
}

/** Collects the protocol; a repeated section, role or field is reported instead of silently overwriting (AI output). */
class Parser {
  readonly sections: Section[] = [];
  readonly errors: string[] = [];
  private fields: Record<string, string> | undefined;
  private label = '';

  line(line: string): void {
    if (line.startsWith('## ')) this.section(line.slice(3).trim());
    else if (line.startsWith('### ')) this.role(line.slice(4).trim());
    else this.field(line.trim());
  }

  private section(title: string): void {
    if (this.sections.some((section) => section.title === title)) this.errors.push(`Abschnitt doppelt: ${title}`);
    const section: Section = { title, fields: emptyFields(), roles: new Map() };
    this.sections.push(section);
    this.fields = section.fields;
    this.label = title;
  }

  private role(name: string): void {
    const current = this.sections.at(-1);
    if (current === undefined) {
      this.errors.push(`Rolle außerhalb eines Abschnitts: ${name}`);
      return;
    }
    if (current.roles.has(name)) this.errors.push(`${current.title}: Rolle doppelt: ${name}`);
    this.fields = emptyFields();
    current.roles.set(name, this.fields);
    this.label = `${current.title}, ${name}`;
  }

  private field(line: string): void {
    const match = FIELD.exec(line);
    if (match === null) return;
    const key = match[1] ?? '';
    if (this.fields === undefined) {
      this.errors.push(`Feld außerhalb eines Abschnitts: ${key}`);
      return;
    }
    if (Object.hasOwn(this.fields, key)) this.errors.push(`${this.label}: Feld doppelt: ${key}`);
    this.fields[key] = (match[2] ?? '').trim();
  }
}

function parse(markdown: string): Parser {
  const parser = new Parser();
  for (const line of markdown.split('\n')) parser.line(line);
  return parser;
}

function criticErrors(label: string, role: string, fields: Record<string, string> | undefined): string[] {
  if (fields === undefined) return [`${label}: Rolle fehlt: ${role}`];
  const errors: string[] = [];
  const verdict = fields['Urteil'];
  if (verdict === undefined || verdict === '') errors.push(`${label}, ${role}: Urteil fehlt`);
  else if (CRITICS[role]?.has(verdict) !== true) errors.push(`${label}, ${role}: unbekanntes Urteil „${verdict}“`);
  if (!fields['Begründung']) errors.push(`${label}, ${role}: Begründung fehlt`);
  return errors;
}

function roundHeaderErrors(section: Section, number: number, position: number): string[] {
  const label = section.title;
  const errors: string[] = [];
  if (number !== position) errors.push(`${label}: Runden müssen fortlaufend nummeriert sein`);
  if (number > MAX_ROUND) errors.push(`${label}: höchstens zwei Überarbeitungsrunden (Runde 2 und 3)`);
  if (number === 1 && section.fields['Unabhängig'] !== 'ja') {
    errors.push(`${label}: „Unabhängig: ja“ fehlt (Bewertungen ohne Kenntnis der anderen)`);
  }
  if (number > 1 && !section.roles.get('Ghostwriter')?.['Antwort']) {
    errors.push(`${label}: Antwort des Ghostwriters fehlt`);
  }
  return errors;
}

function roundRoleErrors(section: Section, number: number): string[] {
  const label = section.title;
  const errors = Object.keys(CRITICS).flatMap((role) => criticErrors(label, role, section.roles.get(role)));
  const allowed = number > 1 ? ['Ghostwriter', ...Object.keys(CRITICS)] : Object.keys(CRITICS);
  errors.push(...unknownFields(label, section.fields, ROUND_FIELDS));
  for (const [role, fields] of section.roles) {
    if (!allowed.includes(role)) errors.push(`${label}: unbekannte Rolle ${role}`);
    else errors.push(...unknownFields(`${label}, ${role}`, fields, ROLE_FIELDS[role] ?? []));
  }
  return errors;
}

function resultErrors(result: Section, lastRound: Section | undefined): string[] {
  const value = result.fields['Ergebnis'] ?? '';
  const errors = [...result.roles.keys()].map((role) => `Ergebnis: unbekannte Rolle ${role}`);
  errors.push(...unknownFields('Ergebnis', result.fields, RESULT_FIELDS));
  if (!RESULTS.has(value)) errors.push(`Ergebnis: unbekannt „${value}“ (entwurf | kein-post | frage)`);
  if (!result.fields['Begründung']) errors.push('Ergebnis: Begründung fehlt');
  const veto = lastRound?.roles.get('Party-Pooper')?.['Urteil'] === 'veto';
  if (veto && value === 'entwurf') errors.push('Ergebnis: „entwurf“ trotz Veto des Party-Poopers in der letzten Runde');
  return errors;
}

/** Checks the skeleton of a conference protocol (`entwuerfe/<id>/konferenz.md`); returns all violations. */
export function validateConference(markdown: string): string[] {
  const { sections, errors } = parse(markdown);
  const rounds = sections.filter((section) => ROUND.test(section.title));
  const result = sections.find((section) => section.title === 'Ergebnis');
  for (const section of sections) {
    if (section !== result && !rounds.includes(section)) errors.push(`Unbekannter Abschnitt: ${section.title}`);
  }
  if (result !== undefined && sections.at(-1)?.title !== 'Ergebnis') {
    errors.push('Ergebnis muss der letzte Abschnitt sein');
  }
  if (rounds[0]?.title !== 'Runde 1') errors.push('Abschnitt fehlt: Runde 1');
  rounds.forEach((round, index) => {
    const number = Number(ROUND.exec(round.title)?.[1]);
    errors.push(...roundHeaderErrors(round, number, index + 1), ...roundRoleErrors(round, number));
  });
  if (result === undefined) errors.push('Abschnitt fehlt: Ergebnis');
  else errors.push(...resultErrors(result, rounds.at(-1)));
  return errors;
}
