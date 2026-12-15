import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import type { Manifest } from '../src/schema.ts';
import { type CollectDeps, collectStatus } from '../src/status-collect.ts';
import { fakeRun } from './fake-run.ts';

// Plan 05, T-21: Daten für `cwk status` sammeln – Soll-Menge über die Lese-App, Installation der Schreib-App, Pin und
// Prüfung von außen je Repo, offener Sync-PR mit letzter Erinnerung, Commits ohne PR in privaten Repos.

const PIN = 'a'.repeat(40);
const LATEST = 'b'.repeat(40);
const NOW = '2026-12-06T04:00:00Z';
const manifest: Manifest = {
  files: [{ source: 'CONSTITUTION.md', target: 'CONSTITUTION.md', part: 'rules', mode: 'exact' }],
};

const line = (name: string, visibility: string, archived = false) => JSON.stringify({ name, visibility, archived });
const READ_REPOS = [
  line('cwk-sample', 'public'),
  line('werkstatt', 'public'),
  line('alt', 'public', true),
  line('internal', 'private'),
  line('platform', 'private'),
  line('neu', 'public'),
].join('\n');
const WRITE_REPOS = [line('cwk-sample', 'public'), line('neu', 'public')].join('\n');
const FILES: Record<string, Record<string, string>> = {
  'cwk-sample': { 'cwk.json': `{ "cwk": "${PIN}" }\n`, 'CONSTITUTION.md': 'Verfassung\n' },
  internal: { 'cwk.json': `{ "cwk": "${PIN}", "code": false, "docs": "none" }\n`, 'CONSTITUTION.md': 'Verfassung\n' },
  platform: { 'cwk.json': `{ "cwk": "${LATEST}", "code": false }\n`, 'CONSTITUTION.md': 'Verfassung\n' },
  neu: { 'README.md': 'neu\n' },
};

/** Antworten von gh für die Repos oben, je Anfang der Befehlszeile. */
const GITHUB: NonNullable<Parameters<typeof fakeRun>[0]> = [
  [
    'gh api /installation/repositories',
    (call) => ({ stdout: call.env?.GH_TOKEN === 'lesen' ? READ_REPOS : WRITE_REPOS }),
  ],
  [
    'gh repo clone',
    (call) => {
      const [, , , repo = '', dir = ''] = call.line.split(' ');
      for (const [path, text] of Object.entries(FILES[repo.replace('codeslage/', '')] ?? {})) {
        mkdirSync(dirname(join(dir, path)), { recursive: true });
        writeFileSync(join(dir, path), text);
      }
      return {};
    },
  ],
  [
    'gh api -H Accept: application/vnd.github.raw /repos/codeslage/platform/contents/blocklist-status.json',
    { stdout: '{"codeslage/cwk-sample": "2026-11-27"}' },
  ],
  [
    'gh pr list -R codeslage/cwk-sample',
    { stdout: JSON.stringify([{ number: 40, createdAt: '2026-11-20T10:00:00Z' }]) },
  ],
  ['gh pr list', { stdout: '[]' }],
  ['gh api /repos/codeslage/internal/commits?', { stdout: 'c1\nc2\n' }],
  ['gh api /repos/codeslage/internal/commits/c1/pulls', { stdout: '1\n' }],
  ['gh api /repos/codeslage/internal/commits/c2/pulls', { stdout: '0\n' }],
  ['gh api /repos/codeslage/internal/commits/main ', { stdout: 'i9\n' }],
  ['gh api /repos/codeslage/platform/commits/main ', { stdout: 'p9\n' }],
  ['gh api /repos/codeslage/platform/compare/p0...p9', { stdout: 'ahead p1,p2\n' }],
  ['gh api /repos/codeslage/platform/commits/p2/pulls', { stdout: '0\n' }],
  ['gh api /repos/codeslage/platform/commits/p2 ', { stdout: '["README.md"]\n' }],
  ['gh api /repos/codeslage/platform/commits/p1/pulls', { stdout: '0\n' }],
  ['gh api /repos/codeslage/platform/commits/p1 ', { stdout: '["blocklist-status.json"]\n' }],
];

let workDir = '';
afterEach(() => rmSync(workDir, { recursive: true, force: true }));

function setup(rules: Parameters<typeof fakeRun>[0] = []) {
  workDir = mkdtempSync(join(tmpdir(), 'cwk-status-'));
  const fake = fakeRun([...rules, ...GITHUB]);
  const deps: CollectDeps = {
    run: fake.run,
    workDir,
    now: NOW,
    readToken: 'lesen',
    writeToken: 'schreiben',
    state: { reminders: { 'cwk-sample#40': '2026-12-04' }, checked: { platform: 'p0' } },
    source: {
      latest: LATEST,
      readSource: (_sha, path) => (path === 'CONSTITUTION.md' ? 'Verfassung\n' : undefined),
      readManifest: () => manifest,
      isAncestor: () => true,
      behindSince: (pin) => (pin === PIN ? '2026-11-30T09:00:00Z' : undefined),
    },
  };
  return { ...fake, deps };
}

const byName = (deps: CollectDeps) => Object.fromEntries(collectStatus(deps).map((repo) => [repo.name, repo]));

describe('cwk status: Daten sammeln (T-21)', () => {
  it('nimmt alle Projekt-Repos der Lese-App, ohne werkstatt und Archiv, und gleicht die Schreib-App ab', () => {
    const { deps } = setup();
    const repos = byName(deps);
    expect(Object.keys(repos)).toEqual(['cwk-sample', 'internal', 'platform', 'neu']);
    expect(repos['cwk-sample']).toMatchObject({
      visibility: 'public',
      installed: true,
      pin: PIN,
      behindSince: '2026-11-30T09:00:00Z',
      syncPr: { number: 40, createdAt: '2026-11-20T10:00:00Z', lastReminder: '2026-12-04' },
      checkErrors: [],
      blocklistDate: '2026-11-27',
    });
    expect(repos.internal).toMatchObject({ visibility: 'private', installed: false });
    expect(repos.neu?.pin).toBeUndefined();
  });

  it('findet in privaten Repos Commits ohne PR; der Eintrag der Sperrliste in platform zählt nicht', () => {
    const repos = byName(setup().deps);
    expect(repos.internal?.directCommits).toEqual(['c2']);
    expect(repos['cwk-sample']?.directCommits).toEqual([]);
  });

  // Review PR-4a, Befund 2: ab dem zuletzt geprüften Stand von main, nicht nach Commit-Datum.
  it('prüft ab dem zuletzt geprüften Stand von main und gibt den neuen Stand zurück', () => {
    const repos = byName(setup().deps);
    expect(repos.platform).toMatchObject({ directCommits: ['p2'], mainSha: 'p9' });
    expect(repos.internal?.mainSha).toBe('i9');
  });

  it('meldet ein neu geschriebenes main (Force-Push) seit dem letzten Lauf', () => {
    const { deps } = setup([['gh api /repos/codeslage/platform/compare/p0...p9', { stdout: 'diverged p2\n' }]]);
    expect(byName(deps).platform?.checkErrors).toEqual([
      'main wurde seit dem letzten Lauf (p0) neu geschrieben, z. B. per Force-Push (P1)',
    ]);
  });
});

describe('cwk status: Prüfung von außen und Tokens (T-21)', () => {
  it('meldet einen Pin außerhalb von werkstatt/main und Abweichungen aus cwk check', () => {
    const { deps } = setup();
    deps.source.isAncestor = () => false;
    deps.source.readSource = () => 'andere Verfassung\n';
    expect(byName(deps)['cwk-sample']?.checkErrors).toEqual([
      'CONSTITUTION.md: weicht vom CWK-Stand ab (Modus exact)',
      `Pin ${PIN.slice(0, 7)} liegt nicht in werkstatt/main (z. B. aus einem Fork)`,
    ]);
  });

  it('nutzt das Token der Lese-App für alles außer der Installation der Schreib-App', () => {
    const { calls, deps } = setup();
    collectStatus(deps);
    const write = calls.filter((call) => call.env?.GH_TOKEN === 'schreiben').map((call) => call.line);
    expect(write).toEqual([
      'gh api /installation/repositories --paginate --jq .repositories[] | {name, visibility, archived}',
    ]);
    expect(calls.filter((call) => call.line.startsWith('gh ')).every((call) => call.env?.GH_TOKEN !== undefined)).toBe(
      true,
    );
  });
});

// Review PR-4a, Befund 1: der echte Weg bei einem Pin aus einem Fork und bei ungültiger cwk.json.
describe('cwk status: ein kaputtes Repo stoppt den Lauf nicht', () => {
  it('meldet einen unbekannten Pin je Repo, ohne abzubrechen', () => {
    const { deps } = setup();
    deps.source.behindSince = () => {
      throw new Error('fatal: Invalid revision range');
    };
    deps.source.isAncestor = () => {
      throw new Error('fatal: Not a valid commit name');
    };
    deps.source.readManifest = () => undefined;
    const repos = byName(deps);
    expect(repos['cwk-sample']?.checkErrors).toEqual([
      `cwk/manifest.json im Stand ${PIN.slice(0, 7)} nicht lesbar`,
      `Pin ${PIN.slice(0, 7)} liegt nicht in werkstatt/main (z. B. aus einem Fork)`,
    ]);
    expect(Object.keys(repos)).toHaveLength(4);
  });

  it('meldet eine ungültige cwk.json nur für dieses Repo', () => {
    FILES.neu = { 'cwk.json': '{ "cwk": "kein-sha" }\n' };
    try {
      const repos = byName(setup().deps);
      expect(repos.neu?.failure).toMatch(/^Daten nicht lesbar: cwk.json ungültig/);
      expect(repos['cwk-sample']?.pin).toBe(PIN);
    } finally {
      FILES.neu = { 'README.md': 'neu\n' };
    }
  });
});
