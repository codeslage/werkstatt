// Fixed skeleton of the editorial conference protocol (AK-5): round 1 rated independently,
// at most two revision rounds, a veto only for the Party-Pooper, and one of three results.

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

function newSection(title: string): Section {
  return { title, fields: Object.create(null) as Record<string, string>, roles: new Map() };
}

function parseSections(markdown: string): Section[] {
  const sections: Section[] = [];
  let fields: Record<string, string> | undefined;
  for (const line of markdown.split('\n')) {
    const current = sections.at(-1);
    if (line.startsWith('## ')) {
      sections.push(newSection(line.slice(3).trim()));
      fields = sections.at(-1)?.fields;
    } else if (line.startsWith('### ') && current !== undefined) {
      fields = Object.create(null) as Record<string, string>;
      current.roles.set(line.slice(4).trim(), fields);
    } else {
      const match = FIELD.exec(line.trim());
      if (match !== null && fields !== undefined) fields[match[1] ?? ''] = (match[2] ?? '').trim();
    }
  }
  return sections;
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
  for (const role of section.roles.keys()) {
    if (!allowed.includes(role)) errors.push(`${label}: unbekannte Rolle ${role}`);
  }
  return errors;
}

function resultErrors(result: Section, lastRound: Section | undefined): string[] {
  const value = result.fields['Ergebnis'] ?? '';
  const errors: string[] = [];
  if (!RESULTS.has(value)) errors.push(`Ergebnis: unbekannt „${value}“ (entwurf | kein-post | frage)`);
  if (!result.fields['Begründung']) errors.push('Ergebnis: Begründung fehlt');
  const veto = lastRound?.roles.get('Party-Pooper')?.['Urteil'] === 'veto';
  if (veto && value === 'entwurf') errors.push('Ergebnis: „entwurf“ trotz Veto des Party-Poopers in der letzten Runde');
  return errors;
}

/** Checks the skeleton of a conference protocol (`entwuerfe/<id>/konferenz.md`); returns all violations. */
export function validateConference(markdown: string): string[] {
  const sections = parseSections(markdown);
  const rounds = sections.filter((section) => ROUND.test(section.title));
  const result = sections.find((section) => section.title === 'Ergebnis');
  const errors = sections
    .filter((section) => section !== result && !rounds.includes(section))
    .map((section) => `Unbekannter Abschnitt: ${section.title}`);
  if (rounds[0]?.title !== 'Runde 1') errors.push('Abschnitt fehlt: Runde 1');
  rounds.forEach((round, index) => {
    const number = Number(ROUND.exec(round.title)?.[1]);
    errors.push(...roundHeaderErrors(round, number, index + 1), ...roundRoleErrors(round, number));
  });
  if (result === undefined) errors.push('Abschnitt fehlt: Ergebnis');
  else errors.push(...resultErrors(result, rounds.at(-1)));
  return errors;
}
