import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { validPost, withField } from './fixtures.ts';

const CLI = join(import.meta.dirname, '..', 'src', 'cli.ts');
const dir = mkdtempSync(join(tmpdir(), 'content-cli-'));
afterAll(() => rmSync(dir, { recursive: true, force: true }));

function run(...args: string[]): { status: number | null; stderr: string } {
  const result = spawnSync(process.execPath, [CLI, ...args], { encoding: 'utf8' });
  return { status: result.status, stderr: result.stderr };
}

function file(name: string, text: string): string {
  const path = join(dir, name);
  writeFileSync(path, text);
  return path;
}

// The interview statement must be in the text since T-09 runs all checks (AK-4).
const goodPost = validPost.replace('Text des Posts', 'Ich hätte mit drei Wochen gerechnet.');

/** Own folder per post: posts in one folder share the one-post-per-day rule. */
function alone(name: string, text: string): string {
  const sub = mkdtempSync(join(dir, 'einzeln-'));
  const path = join(sub, name);
  writeFileSync(path, text);
  return path;
}

describe('content check', () => {
  it('ist grün für einen gültigen Post und nennt nicht Geprüftes', () => {
    const result = spawnSync(process.execPath, [CLI, 'check', alone('ok.md', goodPost)], { encoding: 'utf8' });
    expect(result.status).toBe(0);
    expect(result.stderr).toBe('');
    expect(result.stdout).toContain('Hinweis: Zahlen nicht geprüft (--werkstatt fehlt)');
  });

  it('meldet Datei und Grund und endet mit 1', () => {
    const bad = file('bad.md', validPost.replace('kanal: linkedin', 'kanal: instagram'));
    const plain = file('plain.md', 'Nur Text\n');
    const result = run('check', bad, plain);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain(`${bad}: schema: kanal: unbekannter Kanal „instagram“`);
    expect(result.stderr).toContain(`${plain}: datei: Frontmatter fehlt`);
  });

  it('bricht mit 2 ab, wenn der Styleguide nicht lesbar ist', () => {
    const result = run('check', '--styleguide', join(dir, 'fehlt.md'), alone('ok.md', goodPost));
    expect(result.status).toBe(2);
    expect(result.stderr).toContain('fehlt.md');
  });

  it('prüft mit --ablage die öffentliche Ablage', () => {
    const root = mkdtempSync(join(dir, 'ablage-'));
    mkdirSync(join(root, '2026-12-09-zahl-der-woche'));
    expect(run('check', '--ablage', root)).toEqual({
      status: 1,
      stderr: expect.stringContaining(`${join(root, '2026-12-09-zahl-der-woche')}: ablage: Datei fehlt: post.md`),
    });
    expect(run('check', '--ablage', root, 'extra.md').status).toBe(2);
  });

  it('erklärt den Aufruf und endet mit 2', () => {
    const result = run();
    expect(result.status).toBe(2);
    expect(result.stderr).toContain('Aufruf:');
  });
});

describe('content diff', () => {
  it('zeigt Unterschied und Abweichungsmaß der Post-Texte', () => {
    const draft = file('entwurf.md', validPost);
    const final = file('fassung.md', validPost.replace('Text des Posts', 'Text des neuen Posts'));
    const result = spawnSync(process.execPath, [CLI, 'diff', draft, final], { encoding: 'utf8' });
    expect(result.status).toBe(0);
    expect(result.stdout).toBe('Text des {+neuen+} Posts\nAbweichung: 25 % (1 Wortänderung bei 4 Wörtern)\n');
  });

  it('nennt die Datei, wenn sie fehlt oder nicht lesbar ist', () => {
    const plain = file('ohne-kopf.md', 'Nur Text\n');
    const missing = join(dir, 'fehlt.md');
    const result = spawnSync(process.execPath, [CLI, 'diff', plain, missing], { encoding: 'utf8' });
    expect(result.status).toBe(1);
    expect(result.stderr).toContain(`${plain}: Frontmatter fehlt`);
    expect(result.stderr).toContain(`${missing}: ENOENT`);
    expect(result.stderr).not.toContain('    at ');
  });

  it('erklärt den Aufruf, wenn eine Datei fehlt', () => {
    expect(run('diff', file('nur.md', validPost)).status).toBe(2);
  });
});

describe('content diff bei einem einzigen Wort', () => {
  it('schreibt Einzahl und Mehrzahl richtig', () => {
    const draft = alone('a.md', validPost.replace('Text des Posts', 'Hallo'));
    const final = alone('b.md', validPost.replace('Text des Posts', 'Welt'));
    const result = spawnSync(process.execPath, [CLI, 'diff', draft, final], { encoding: 'utf8' });
    expect(result.stdout).toContain('Abweichung: 100 % (1 Wortänderung bei 1 Wort)');
  });
});

describe('content publish', () => {
  it('bricht ohne Zugang mit Exit 2 ab, ohne etwas zu tun', () => {
    const env = { ...process.env, LINKEDIN_TOKEN: '', LINKEDIN_AUTHOR: 'a', PUBLIC_BLOCKLIST: 'x' };
    const result = spawnSync(process.execPath, [CLI, 'publish', '--repo', dir], { encoding: 'utf8', env });
    expect(result.status).toBe(2);
    expect(result.stderr).toContain('LINKEDIN_TOKEN fehlt');
  });

  it('verlangt --repo', () => {
    expect(spawnSync(process.execPath, [CLI, 'publish'], { encoding: 'utf8' }).status).toBe(2);
  });
});

const git = (cwd: string, ...args: string[]): string =>
  execFileSync('git', ['-C', cwd, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();

/** Bare origin with a post on `main` (no time, so due at the merge) and a full clone of it. */
function repoWithPost(name: string, body: string): { origin: string; clone: string } {
  const origin = join(dir, `${name}.git`);
  const seed = mkdtempSync(join(dir, `${name}-seed-`));
  git(dir, 'init', '-q', '--bare', '-b', 'main', origin);
  git(seed, 'init', '-q', '-b', 'main');
  mkdirSync(join(seed, 'content/posts'), { recursive: true });
  const text = withField(validPost, 'publish_at', undefined).replace('Text des Posts', body);
  writeFileSync(join(seed, 'content/posts/a.md'), text);
  git(seed, 'add', '.');
  git(seed, '-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-q', '-m', 'Abnahme');
  git(seed, 'push', '-q', origin, 'main');
  const clone = join(dir, `${name}-clone`);
  git(dir, 'clone', '-q', `file://${origin}`, clone);
  return { origin, clone };
}

const env = (extra: Record<string, string> = {}): NodeJS.ProcessEnv => ({
  ...process.env,
  LINKEDIN_TOKEN: 'nicht-echt',
  LINKEDIN_AUTHOR: 'abc-123',
  PUBLIC_BLOCKLIST: 'Geheimprojekt',
  ...extra,
});

describe('content publish mit echtem Repo, ohne LinkedIn (Review T-12 bis T-14)', () => {
  it('postet nichts mit Sperrbegriff: Exit 1, Post-ID und Regel, kein Vermerk auf dem Remote (AK-7, AK-8)', () => {
    const { origin, clone } = repoWithPost('sperre', 'Heute zum Geheimprojekt.');
    const result = spawnSync(process.execPath, [CLI, 'publish', '--repo', clone], { encoding: 'utf8', env: env() });
    expect(result.status).toBe(1);
    expect(result.stderr).toMatch(/^2026-12-09-zahl-der-woche: oeffentlich: /m);
    expect(git(origin, 'branch', '--list', 'content-state')).toBe('');
  });

  it('postet nichts, wenn die Sperrliste nur einen Kommentar enthält (AK-7)', () => {
    const { origin, clone } = repoWithPost('leer', 'Text des Posts');
    const result = spawnSync(process.execPath, [CLI, 'publish', '--repo', clone], {
      encoding: 'utf8',
      env: env({ PUBLIC_BLOCKLIST: '# leer' }),
    });
    expect(result.status).toBe(1);
    expect(result.stderr).toMatch(/^2026-12-09-zahl-der-woche: Öffentlich-Prüfung abgebrochen/m);
    expect(git(origin, 'branch', '--list', 'content-state')).toBe('');
  });

  it('lehnt eine Autor-Kennung als URN ab, bevor etwas geschrieben wird (Exit 2)', () => {
    const { origin, clone } = repoWithPost('kennung', 'Text des Posts');
    const result = spawnSync(process.execPath, [CLI, 'publish', '--repo', clone], {
      encoding: 'utf8',
      env: env({ LINKEDIN_AUTHOR: 'urn:li:person:abc' }),
    });
    expect(result.status).toBe(2);
    expect(result.stderr).toContain('LINKEDIN_AUTHOR: ungültige Kennung');
    expect(git(origin, 'branch', '--list', 'content-state')).toBe('');
  });

  it('bricht in einem flachen Clone mit Exit 1 ab', () => {
    const { origin } = repoWithPost('flach', 'Text des Posts');
    const shallow = join(dir, 'flach-shallow');
    git(dir, 'clone', '-q', '--depth', '1', `file://${origin}`, shallow);
    const result = spawnSync(process.execPath, [CLI, 'publish', '--repo', shallow], { encoding: 'utf8', env: env() });
    expect(result.status).toBe(1);
    expect(result.stderr).toMatch(/^Lauf abgebrochen: .*flacher Clone/m);
  });
});
