import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { checkDocument } from '../src/check.ts';
import {
  NUMERALS,
  planWithoutCheck,
  specWithTwoArticles,
  specWithoutCheckRows,
  validPlan,
  validSpec,
  withRow,
} from './fixtures.ts';

const REPO_ROOT = join(import.meta.dirname, '..', '..', '..');
const CLI = join(import.meta.dirname, '..', 'src', 'cli.ts');

describe('Spec-Check: gültige Dokumente (AK-16)', () => {
  it('akzeptiert eine vollständige Spec', () => {
    expect(checkDocument('spec', validSpec, NUMERALS)).toEqual([]);
  });

  it('akzeptiert einen vollständigen Plan ohne AK-Tabelle', () => {
    expect(checkDocument('plan', validPlan, NUMERALS)).toEqual([]);
  });

  it('akzeptiert eine Spec mit nur zwei Artikelzeilen', () => {
    expect(checkDocument('spec', specWithTwoArticles, NUMERALS)).toEqual([]);
  });

  it('akzeptiert einen Plan ohne Constitution-Check-Abschnitt', () => {
    expect(checkDocument('plan', planWithoutCheck, NUMERALS)).toEqual([]);
  });

  it('akzeptiert ⚠️ mit Anmerkung und – ohne Anmerkung', () => {
    let text = withRow(
      validSpec,
      'VIII Datenschutz & EU',
      '| VIII Datenschutz & EU | ⚠️ | US-Dienste, siehe dsgvo.md |',
    );
    text = withRow(text, 'IX Mensch im Loop', '| IX Mensch im Loop | – | |');
    expect(checkDocument('spec', text, NUMERALS)).toEqual([]);
  });
});

describe('Spec-Check: fehlende Pflichtteile werden gemeldet (AK-16)', () => {
  it.each([
    ['status-fehlt', validSpec.replace(/^> Status:.*$/m, '')],
    ['constitution-bezug-fehlt', validSpec.replace('`CONSTITUTION.md` (v1.1.0)', '`CONSTITUTION.md`')],
    ['ak-tabelle-fehlt', validPlan],
    ['constitution-check-fehlt', validSpec.replace('## Constitution-Check', '## Etwas anderes')],
    ['artikel-unbekannt: XX', withRow(validSpec, 'XII Offen dokumentieren', '| XX Unbekannt | ✅ | |')],
    ['constitution-check-leer', specWithoutCheckRows],
    ['bewertung-ungueltig: III', withRow(validSpec, 'III Kleine Schritte', '| III Kleine Schritte | ok | passt |')],
    ['anmerkung-fehlt: VII', withRow(validSpec, 'VII Sicher als Standard', '| VII Sicher als Standard | ⚠️ | |')],
  ])('%s', (error, text) => {
    expect(checkDocument('spec', text, NUMERALS)).toContain(error);
  });
});

describe('Spec-Check über das Repo', () => {
  it('alle spec.md und plan.md unter specs/ sind vollständig', () => {
    const result = spawnSync(process.execPath, [CLI, join(REPO_ROOT, 'specs')], { encoding: 'utf8' });
    expect(result.stderr).toBe('');
    expect(result.status).toBe(0);
  });

  it('endet mit Exit 1 und nennt die Datei, wenn ein Dokument unvollständig ist', () => {
    const dir = mkdtempSync(join(tmpdir(), 'spec-check-'));
    try {
      mkdirSync(join(dir, '99-beispiel'));
      writeFileSync(
        join(dir, '99-beispiel', 'spec.md'),
        withRow(validSpec, 'III Kleine Schritte', '| III Kleine Schritte | ok | passt |'),
      );
      const result = spawnSync(process.execPath, [CLI, dir], { encoding: 'utf8' });
      expect(result.status).toBe(1);
      expect(result.stderr).toContain('bewertung-ungueltig: III');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('übergeht Review-Dateien unter reviews/, prüft aber den echten Plan', () => {
    const dir = mkdtempSync(join(tmpdir(), 'spec-check-'));
    const withoutStatus = validPlan.replace(/^> Status:.*$/m, '');
    try {
      mkdirSync(join(dir, '99-beispiel', 'reviews'), { recursive: true });
      writeFileSync(join(dir, '99-beispiel', 'reviews', 'plan.md'), withoutStatus);
      const reviewOnly = spawnSync(process.execPath, [CLI, dir], { encoding: 'utf8' });
      expect(reviewOnly.stderr).toBe('');
      expect(reviewOnly.status).toBe(0);

      writeFileSync(join(dir, '99-beispiel', 'plan.md'), withoutStatus);
      const withPlan = spawnSync(process.execPath, [CLI, dir], { encoding: 'utf8' });
      expect(withPlan.status).toBe(1);
      expect(withPlan.stderr).toContain(`${join(dir, '99-beispiel', 'plan.md')}: status-fehlt`);
      expect(withPlan.stderr).not.toContain(join(dir, '99-beispiel', 'reviews'));
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
