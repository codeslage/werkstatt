// Abnahmetests je PR-Gruppe (docs/prozess/sdd-ablauf.md, Regel „Abnahmetests zuerst“):
// Abschnitt „## Abnahmetests“ in tasks.md lesen, nächsten Schritt bestimmen, Kontextpaket für test-autor.
import { acceptanceRows, column, planSection, tableUnder, type Task } from './plan.ts';

type GateStatus = 'offen' | 'zur Freigabe' | 'freigegeben';

export interface AcceptanceGate {
  pr: string;
  files: string[];
  command: string;
  status: GateStatus;
  /** Commit der freigegebenen Tests aus der Spalte „Freigabe“. */
  commit: string | undefined;
}

/** ohne: Vorhaben ohne Abschnitt (alter Ablauf) · schreiben: test-autor starten · warten: Freigabe fehlt. */
export type GateStep = 'ohne' | 'schreiben' | 'warten' | 'umsetzen';

const HEADING = '## Abnahmetests';

function unquote(text: string): string {
  return text.replaceAll('`', '').trim();
}

function statusOf(cell: string): GateStatus {
  if (cell.includes('✅')) return 'freigegeben';
  if (cell.includes('📝')) return 'zur Freigabe';
  return 'offen';
}

/** Zeile der PR-Gruppe; undefined, wenn tasks.md keinen Abschnitt „Abnahmetests“ hat. */
export function acceptanceGate(tasksText: string, pr: string): AcceptanceGate | undefined {
  if (!tasksText.split(/\r?\n/).some((line) => line.trim() === HEADING)) return undefined;
  const { header, rows } = tableUnder(tasksText, HEADING);
  const values = rows.find((row) => (row[0] ?? '').toUpperCase() === pr.toUpperCase());
  if (values === undefined) return { pr, files: [], command: '', status: 'offen', commit: undefined };
  const cell = (name: string): string => {
    const index = header.findIndex((key) => key.toLowerCase().startsWith(name.toLowerCase()));
    return index === -1 ? '' : (values[index] ?? '');
  };
  return {
    pr,
    files: unquote(cell('Dateien'))
      .split(/\s+/)
      .filter((file) => file !== '' && file !== '–' && file !== '-'),
    command: unquote(cell('Befehl')),
    status: statusOf(cell('Status')),
    commit: /\b[0-9a-f]{7,40}\b/.exec(cell('Freigabe'))?.[0],
  };
}

export function nextStep(gate: AcceptanceGate | undefined): GateStep {
  if (gate === undefined) return 'ohne';
  if (gate.status === 'offen') return 'schreiben';
  if (gate.status === 'zur Freigabe') return 'warten';
  return 'umsetzen';
}

/** Was an einer freigegebenen Zeile fehlt, damit der Dirigent die Tests schützen und ausführen kann. */
export function gateProblem(gate: AcceptanceGate): string | undefined {
  const missing = [
    gate.commit === undefined ? 'Commit in „Freigabe“' : '',
    gate.files.length === 0 ? '„Dateien“' : '',
    gate.command === '' ? '„Befehl“' : '',
  ].filter((text) => text !== '');
  return missing.length === 0 ? undefined : `Abnahmetests ${gate.pr}: es fehlt ${missing.join(', ')}.`;
}

/** Kontextpaket für den Auftrag `abnahmetests PR-xx`: nur Spec, Plan-Schnittstellen und Vorgaben, kein Code. */
export function acceptanceContext(
  pr: string,
  branch: string,
  tasks: Task[],
  spec: string,
  plan: string,
  project: string,
): string {
  const aks = tasks.map((task) => column(task, 'AK')).join(', ');
  const missing = (name: string): string => `(Abschnitt „${name}“ nicht gefunden – Lücke im Plan melden)`;
  return [
    `# Kontextpaket ${pr} Abnahmetests (${project})`,
    '',
    `Branch: \`${branch}\``,
    `Tasks: ${tasks.map((task) => task.id).join(', ')}`,
    '',
    `## Akzeptanzkriterien (specs/${project}/spec.md)`,
    '',
    ...acceptanceRows(spec, aks),
    '',
    `## Schnittstellen (specs/${project}/plan.md)`,
    '',
    planSection(plan, 'Schnittstellen') ?? missing('Schnittstellen'),
    '',
    `## Vorgaben für Abnahmetests (specs/${project}/plan.md)`,
    '',
    planSection(plan, 'Abnahmetests') ?? missing('Abnahmetests'),
    '',
    'Agent `test-autor` mit Vorhaben, PR-Gruppe und diesem Kontextpaket starten. Kein Anwendungscode lesen.',
    '',
  ].join('\n');
}
