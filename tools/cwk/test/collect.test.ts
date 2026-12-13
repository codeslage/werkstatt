import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { type CollectDocsDeps, collectDocs, toPage } from '../src/collect.ts';
import { spawnRun } from '../src/gh.ts';
import { fakeRun } from './fake-run.ts';

// Plan 05, T-25 (AK-11, AK-14, AK-15): `cwk collect` sammelt die Doku aller Repos für das Portal ein. Öffentlich nur,
// was ein Repo ausdrücklich oder als öffentliches Repo freigibt; vor der Veröffentlichung läuft der Öffentlich-Scan.

const PIN = 'a'.repeat(40);
const line = (name: string, visibility: string, archived = false) => JSON.stringify({ name, visibility, archived });
const REPOS = [
  line('werkstatt', 'public'),
  line('quiz', 'public'),
  line('alt', 'public', true),
  line('notes', 'private'),
  line('freigegeben', 'private'),
  line('internal', 'private'),
].join('\n');

const cwk = (extra = '') => `{ "cwk": "${PIN}"${extra} }\n`;
const FILES: Record<string, Record<string, string>> = {
  werkstatt: {
    'README.md': '# werkstatt\n\nDie Werkstatt.\n',
    'docs/betrieb.md': '# Betrieb\n\nSo läuft es.\n',
    'specs/01-vision.md': '# Vision\n\nWohin.\n',
    'apps/web/README.md': '# nicht einsammeln\n',
  },
  quiz: { 'cwk.json': cwk(), 'README.md': '# Quiz\n\nEin Quiz.\n', 'docs/regeln.md': '# Regeln\n\nSo spielt man.\n' },
  notes: { 'cwk.json': cwk(), 'docs/plan.md': '# Plan\n\nIntern.\n' },
  freigegeben: { 'cwk.json': cwk(', "docs": "public"'), 'docs/info.md': '# Info\n\nÖffentlich.\n' },
  internal: { 'cwk.json': cwk(', "docs": "none"'), 'docs/geheim.md': '# Geheim\n\nNie im Portal.\n' },
};

function write(dir: string, files: Record<string, string>) {
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), text);
  }
}

let temp = '';
afterEach(() => rmSync(temp, { recursive: true, force: true }));

function setup(visibility: 'public' | 'internal', scan: Parameters<typeof fakeRun>[0] = []) {
  temp = mkdtempSync(join(tmpdir(), 'cwk-collect-'));
  const source = join(temp, 'werkstatt');
  write(source, FILES.werkstatt ?? {});
  const fake = fakeRun([
    ...scan,
    ['gh api /installation/repositories', { stdout: REPOS }],
    [
      'gh repo clone',
      (call) => {
        const [, , , repo = '', dir = ''] = call.line.split(' ');
        write(dir, FILES[repo.replace('codeslage/', '')] ?? {});
        return {};
      },
    ],
  ]);
  const deps: CollectDocsDeps = {
    run: fake.run,
    readToken: 'lesen',
    source,
    workDir: join(temp, 'clones'),
    outDir: join(temp, 'content'),
    visibility,
    env: {},
  };
  return { ...fake, deps };
}

function tree(dir: string): string[] {
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => relative(dir, join(entry.parentPath, entry.name)))
    .sort();
}

describe('cwk collect: welche Doku auf welche Site kommt (AK-11, AK-14)', () => {
  it('öffentlich: werkstatt (docs, specs), öffentliche Repos und ausdrücklich freigegebene private Repos', () => {
    const { deps } = setup('public');
    expect(collectDocs(deps)).toEqual(['werkstatt', 'freigegeben', 'quiz']);
    expect(tree(deps.outDir)).toEqual([
      'freigegeben/docs/info.md',
      'freigegeben/index.md',
      'index.md',
      'quiz/docs/regeln.md',
      'quiz/index.md',
      'werkstatt/docs/betrieb.md',
      'werkstatt/index.md',
      'werkstatt/specs/01-vision.md',
    ]);
  });

  it('intern: zusätzlich private Repos ohne Festlegung, nie ein Repo mit docs none', () => {
    const { deps } = setup('internal');
    expect(collectDocs(deps)).toEqual(['werkstatt', 'freigegeben', 'notes', 'quiz']);
    expect(existsSync(join(deps.outDir, 'notes/docs/plan.md'))).toBe(true);
    expect(existsSync(join(deps.outDir, 'internal'))).toBe(false);
  });

  it('liest alle Repos mit dem Token der Lese-App und löscht die Klone danach', () => {
    const { calls, deps } = setup('public');
    collectDocs(deps);
    const gh = calls.filter((call) => call.line.startsWith('gh '));
    expect(gh.every((call) => call.env?.GH_TOKEN === 'lesen')).toBe(true);
    expect(gh.some((call) => call.line.includes('codeslage/werkstatt'))).toBe(false);
    expect(existsSync(deps.workDir)).toBe(false);
  });

  it('legt eine Startseite mit einem Verweis je Repo an', () => {
    const { deps } = setup('public');
    collectDocs(deps);
    const index = readFileSync(join(deps.outDir, 'index.md'), 'utf8');
    for (const repo of ['werkstatt', 'freigegeben', 'quiz']) expect(index).toContain(`[${repo}](/${repo}/)`);
    expect(readFileSync(join(deps.outDir, 'freigegeben/index.md'), 'utf8')).toContain('title: "freigegeben"');
  });
});

describe('cwk collect: Seiten (T-25)', () => {
  it('nimmt den Titel aus der ersten Überschrift und entfernt sie aus dem Text', () => {
    expect(toPage('# Betrieb: „heute“\n\nText.\n', 'betrieb')).toBe('---\ntitle: "Betrieb: „heute“"\n---\n\nText.\n');
  });

  it('nimmt ohne Überschrift den Dateinamen und ersetzt eine vorhandene Frontmatter', () => {
    expect(toPage('---\nlayout: x\n---\nNur Text.\n', 'note')).toBe('---\ntitle: "note"\n---\nNur Text.\n');
  });
});

describe('cwk collect: Öffentlich-Scan vor der Veröffentlichung (AK-15)', () => {
  it('scannt den gesammelten Inhalt der öffentlichen Site mit Pflicht-Sperrliste', () => {
    const { deps, lines } = setup('public');
    collectDocs(deps);
    expect(lines()).toContain(
      `node ${join(deps.source, 'tools/public-scan/src/cli.ts')} dir ${deps.outDir} --require-blocklist`,
    );
  });

  it('scannt die interne Site nicht gegen die Sperrliste', () => {
    const { deps, lines } = setup('internal');
    collectDocs(deps);
    expect(lines().some((entry) => entry.includes('public-scan'))).toBe(false);
  });

  // Echter Scan mit einem nur für diesen Test erfundenen Begriff, nicht mit der Sperrliste.
  const realScan = (call: { line: string; env?: Record<string, string> }) => {
    const [cmd = '', ...args] = call.line.split(' ');
    return spawnRun(cmd, args, call.env === undefined ? {} : { env: call.env });
  };
  function withRealScan() {
    const { deps } = setup('public', [['node ', realScan]]);
    deps.source = join(import.meta.dirname, '../../..');
    deps.env = { PUBLIC_BLOCKLIST: 'canary-probe-term' };
    return deps;
  }

  it('lässt sauberen Inhalt beim echten Scan durch (Gegenprobe)', () => {
    const deps = withRealScan();
    expect(collectDocs(deps)).toContain('quiz');
    expect(existsSync(join(deps.outDir, 'quiz/docs/regeln.md'))).toBe(true);
  });

  it('bricht bei einem Kanarienbegriff ab und lässt keinen Inhalt zurück', () => {
    const deps = withRealScan();
    FILES.quiz = { ...FILES.quiz, 'docs/probe.md': '# Probe\n\ncanary-probe-term\n' };
    try {
      expect(() => collectDocs(deps)).toThrow(
        'Öffentlich-Scan: Fund im gesammelten Inhalt, nichts wird veröffentlicht',
      );
      expect(existsSync(deps.outDir)).toBe(false);
    } finally {
      delete FILES.quiz?.['docs/probe.md'];
    }
  });
});
