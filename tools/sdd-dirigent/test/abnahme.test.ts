import { describe, expect, it } from 'vitest';
import { acceptanceContext, acceptanceGate, gateProblem, nextStep } from '../src/abnahme.ts';
import { parseTasks, tasksOfPr } from '../src/plan.ts';

const TASKS = `# 07-beispiel – Tasks

## Tasks

| ID   | Task    | AK   | Test | Abhängig von | PR    | Plan-Abschnitt | Dateien  | Soll | Ist | Status |
| ---- | ------- | ---- | ---- | ------------ | ----- | -------------- | -------- | ---- | --- | ------ |
| T-01 | Liste   | AK-1 | e2e  | –            | PR-01 | Schritt 1      | src/a.ts | 0.5  |     | ⬜     |
| T-02 | Löschen | AK-2 | e2e  | T-01         | PR-02 | Schritt 2      | src/b.ts | 0.5  |     | ⬜     |

## Abnahmetests

### Freigabe je PR-Gruppe

| PR    | Dateien                                      | Befehl                     | Status | Freigabe            |
| ----- | -------------------------------------------- | -------------------------- | ------ | ------------------- |
| PR-01 | \`abnahme/pr-01.spec.ts abnahme/api.test.ts\` | \`pnpm test:abnahme pr-01\` | ✅     | 2026-12-01, a1b2c3d |
| PR-02 | abnahme/pr-02.spec.ts                        | pnpm test:abnahme pr-02    | 📝     | –                   |

### Zuordnung AK → Test

| AK   | PR    | Test | Art |
| ---- | ----- | ---- | --- |
| AK-1 | PR-01 |      |     |

## Analyse (Stufe 5)
`;

const SPEC = `| AK   | Kriterium | Nachweis |
| ---- | --------- | -------- |
| AK-1 | Liste zeigt Karten | automatisiert (Oberfläche) |
| AK-2 | Löschen entfernt die Karte | automatisiert (Oberfläche) |
`;

const PLAN = `# Plan

## Datenmodell & Schnittstellen

DELETE /cards/:id liefert 204.

## Teststrategie

## Abnahmetests

Browser: Playwright.

## Constitution-Check
`;

describe('acceptanceGate', () => {
  it('liefert undefined für Vorhaben ohne Abschnitt (alter Ablauf)', () => {
    expect(acceptanceGate(TASKS.replace('## Abnahmetests', '## Sonstiges'), 'PR-01')).toBeUndefined();
  });

  it('liest Dateien, Befehl, Status und Commit einer freigegebenen Zeile', () => {
    expect(acceptanceGate(TASKS, 'pr-01')).toEqual({
      pr: 'pr-01',
      files: ['abnahme/pr-01.spec.ts', 'abnahme/api.test.ts'],
      command: 'pnpm test:abnahme pr-01',
      status: 'freigegeben',
      commit: 'a1b2c3d',
    });
  });

  it('erkennt „zur Freigabe“ ohne Commit', () => {
    const gate = acceptanceGate(TASKS, 'PR-02');
    expect(gate?.status).toBe('zur Freigabe');
    expect(gate?.commit).toBeUndefined();
  });

  it('behandelt eine fehlende Zeile als offen', () => {
    expect(acceptanceGate(TASKS, 'PR-03')).toMatchObject({ status: 'offen', files: [], command: '' });
  });

  it('liest nur die erste Tabelle des Abschnitts, nicht die Zuordnung', () => {
    expect(acceptanceGate(TASKS, 'AK-1')?.status).toBe('offen');
  });
});

describe('nextStep', () => {
  it('folgt dem Status der PR-Gruppe', () => {
    expect(nextStep(undefined)).toBe('ohne');
    expect(nextStep(acceptanceGate(TASKS, 'PR-03'))).toBe('schreiben');
    expect(nextStep(acceptanceGate(TASKS, 'PR-02'))).toBe('warten');
    expect(nextStep(acceptanceGate(TASKS, 'PR-01'))).toBe('umsetzen');
  });
});

describe('gateProblem', () => {
  it('ist leer bei vollständiger Freigabe', () => {
    const gate = acceptanceGate(TASKS, 'PR-01');
    expect(gate === undefined ? 'fehlt' : gateProblem(gate)).toBeUndefined();
  });

  it('nennt fehlenden Commit, Dateien und Befehl', () => {
    const problem = gateProblem({ pr: 'PR-09', files: [], command: '', status: 'freigegeben', commit: undefined });
    expect(problem).toContain('Commit');
    expect(problem).toContain('Dateien');
    expect(problem).toContain('Befehl');
  });
});

describe('acceptanceContext', () => {
  const tasks = tasksOfPr(parseTasks(TASKS), 'PR-02');
  const text = acceptanceContext('PR-02', 'feature/07-beispiel-pr-02', tasks, SPEC, PLAN, '07-beispiel');

  it('enthält AKs der PR-Gruppe, Schnittstellen und Vorgaben', () => {
    expect(text).toContain('Löschen entfernt die Karte');
    expect(text).not.toContain('Liste zeigt Karten');
    expect(text).toContain('DELETE /cards/:id');
    expect(text).toContain('Playwright');
  });

  it('nennt keine Code-Dateien der Tasks', () => {
    expect(text).not.toContain('src/b.ts');
  });

  it('meldet fehlende Plan-Abschnitte als Lücke', () => {
    expect(acceptanceContext('PR-02', 'b', tasks, SPEC, '# Plan', '07-beispiel')).toContain('Lücke im Plan');
  });
});
