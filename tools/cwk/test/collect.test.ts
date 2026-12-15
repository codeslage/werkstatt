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
  line('ohne', 'private'),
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
  ohne: { 'docs/lose.md': '# Lose\n\nNicht angebunden.\n' },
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
      '.cwk-collect',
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
    expect(collectDocs(deps)).toEqual(['werkstatt', 'freigegeben', 'notes', 'ohne', 'quiz']);
    expect(existsSync(join(deps.outDir, 'notes/docs/plan.md'))).toBe(true);
    expect(existsSync(join(deps.outDir, 'internal'))).toBe(false);
  });

  // Review PR-5a, Befund 5: privates Repo ohne cwk.json ist intern (AK-14).
  it('nimmt ein privates Repo ohne cwk.json nur auf die interne Site', () => {
    expect(collectDocs(setup('public').deps)).not.toContain('ohne');
    expect(collectDocs(setup('internal').deps)).toContain('ohne');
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

// Review PR-5a, Befunde 3 und 4: kein nicht gescannter Rest, kein Löschen fremder Ordner.
describe('cwk collect: Ausgabeordner', () => {
  it('löscht den Ausgabeordner, wenn ein Repo nicht lesbar ist', () => {
    const { deps } = setup('public', [['gh repo clone codeslage/quiz', { status: 1, stderr: 'kaputt' }]]);
    expect(() => collectDocs(deps)).toThrow('kaputt');
    expect(existsSync(deps.outDir)).toBe(false);
  });

  it('löscht keinen Ordner, den cwk collect nicht angelegt hat', () => {
    const { deps } = setup('public');
    write(deps.outDir, { 'eigenes.md': 'bleibt\n' });
    expect(() => collectDocs(deps)).toThrow('nicht von cwk collect angelegt');
    expect(readFileSync(join(deps.outDir, 'eigenes.md'), 'utf8')).toBe('bleibt\n');
  });

  it('lehnt den Checkout von werkstatt oder einen Ordner darüber als Ziel ab', () => {
    const { deps } = setup('public');
    for (const outDir of [deps.source, temp]) {
      expect(() => collectDocs({ ...deps, outDir })).toThrow('darf nicht --source sein oder enthalten');
    }
    expect(existsSync(join(deps.source, 'README.md'))).toBe(true);
  });

  it('überschreibt einen früheren Lauf', () => {
    const { deps } = setup('public');
    collectDocs(deps);
    expect(collectDocs(deps)).toContain('quiz');
  });
});

describe('cwk collect: Seiten (T-25)', () => {
  it('nimmt den Titel aus der ersten Überschrift und entfernt sie aus dem Text', () => {
    expect(toPage('# Betrieb: „heute“\n\nText.\n', 'betrieb')).toBe('---\ntitle: "Betrieb: „heute“"\n---\n\nText.\n');
  });

  // Review PR-5a, Befund 6: Kommentar im Codeblock ist keine Überschrift; Frontmatter auch mit CRLF.
  it('übergeht Zeilen in Codeblöcken und versteht CRLF', () => {
    const text = 'Text.\n\n```sh\n# install\npnpm i\n```\n';
    expect(toPage(text, 'seite')).toBe(`---\ntitle: "seite"\n---\n${text}`);
    expect(toPage('---\r\nlayout: x\r\n---\r\n# Titel\r\nText.\r\n', 'seite')).toBe(
      '---\ntitle: "Titel"\n---\nText.\n',
    );
  });

  it('nimmt ohne Überschrift den Dateinamen und ersetzt eine vorhandene Frontmatter', () => {
    expect(toPage('---\nlayout: x\n---\nNur Text.\n', 'note')).toBe('---\ntitle: "note"\n---\nNur Text.\n');
  });
});

describe('cwk collect: Öffentlich-Scan vor der Veröffentlichung (AK-15)', () => {
  it('scannt eine flache Kopie des gesammelten Inhalts mit Pflicht-Sperrliste, ohne Inline-Ausnahmen', () => {
    const { deps, lines } = setup('public');
    collectDocs(deps);
    const cli = join(deps.source, 'tools/public-scan/src/cli.ts');
    const scan = lines().find((entry) => entry.startsWith(`node ${cli} dir `)) ?? '';
    expect(scan).toMatch(/ dir \S+ --require-blocklist --ignore-allow$/);
    // Nachreview PR-5a, Befund 1: nicht im Ordner der Klone, damit kein Repo `scan` im Scan landet.
    expect(scan.split(' ')[3]?.startsWith(deps.workDir)).toBe(false);
  });

  it('scannt die interne Site nicht gegen die Sperrliste', () => {
    const { deps, lines } = setup('internal');
    collectDocs(deps);
    expect(lines().some((entry) => entry.includes('public-scan'))).toBe(false);
  });
});

describe('cwk collect: echter Öffentlich-Scan mit erfundenem Begriff (AK-15)', () => {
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

  // Review PR-5a, Befunde 1 und 2: Pfade, die gitleaks sonst auslässt, und Inline-Ausnahmen gelten nicht.
  it.each([
    ['docs/vendor/bundle/a.md', 'canary-probe-term'],
    ['docs/x/node_modules/b.md', 'canary-probe-term'],
    ['docs/c.md', 'canary-probe-term # gitleaks:allow'],
  ])('findet den Begriff auch in %s', (path, line) => {
    const deps = withRealScan();
    FILES.quiz = { ...FILES.quiz, [path]: `# Probe\n\n${line}\n` };
    try {
      expect(() => collectDocs(deps)).toThrow('Öffentlich-Scan: Fund');
      expect(existsSync(deps.outDir)).toBe(false);
    } finally {
      delete FILES.quiz?.[path];
    }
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
