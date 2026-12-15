import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { allowed, TEST_BLOCK_TERM, violations } from './fixtures.ts';

const CLI = join(import.meta.dirname, '..', 'src', 'cli.ts');
const REPO_ROOT = join(import.meta.dirname, '..', '..', '..');
const tempDirs: string[] = [];

afterEach(() => {
  for (const dir of tempDirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

interface ScanResult {
  exitCode: number | null;
  ruleIds: string[];
}

function scanText(content: string, options: string[] = []): ScanResult {
  const dir = mkdtempSync(join(tmpdir(), 'public-scan-'));
  tempDirs.push(dir);
  const target = join(dir, 'ziel');
  const report = join(dir, 'report.json');
  spawnSync('git', ['init', '-q', target]);
  writeFileSync(join(target, 'fixture.txt'), `${content}\n`);
  const result = spawnSync(process.execPath, [CLI, 'dir', target, '--report', report, ...options], {
    env: { ...process.env, PUBLIC_BLOCKLIST: TEST_BLOCK_TERM },
    encoding: 'utf8',
  });
  const findings = existsSync(report) ? JSON.parse(readFileSync(report, 'utf8')) : [];
  return { exitCode: result.status, ruleIds: findings.map((f: { RuleID: string }) => f.RuleID) };
}

// Plan 05, Review PR-5a, Befund 2: Für das Docs-Portal zählen Inline-Ausnahmen im eingesammelten Inhalt nicht.
describe('public-scan --ignore-allow', () => {
  it('meldet den Begriff trotz gitleaks:allow', () => {
    const line = `${violations.blockTerm} # gitleaks:allow`;
    expect(scanText(line).exitCode).toBe(0);
    expect(scanText(line, ['--ignore-allow']).ruleIds).toContain('codeslage-blocklist');
  });
});

// Plan 09, Review T-05 (2), Befund 2: ''' beendet die TOML-Zeichenkette, gitleaks gibt dann die ganze Konfiguration aus.
describe('public-scan lehnt eine Sperrliste ab, die die Konfiguration zerstört', () => {
  it('bricht ab, ohne die Sperrliste zu verraten', () => {
    const secret = ['zz', 'geheim', 'zz'].join('');
    const result = spawnSync(process.execPath, [CLI, 'dir', REPO_ROOT], {
      env: { ...process.env, PUBLIC_BLOCKLIST: `${secret}\na'''b` },
      encoding: 'utf8',
    });
    expect(result.status).toBe(2);
    expect(result.stderr).toContain("Sperrliste enthält einen Begriff mit ''' (nicht erlaubt), Abbruch.");
    expect(result.stderr + result.stdout).not.toContain(secret);
  });

  it('lehnt auch Steuerzeichen ab, ohne die Sperrliste zu verraten', () => {
    const secret = ['zz', 'geheim', 'zz'].join('');
    for (const control of ['\u0001', '\u007f']) {
      const result = spawnSync(process.execPath, [CLI, 'dir', REPO_ROOT], {
        env: { ...process.env, PUBLIC_BLOCKLIST: `${secret}\na${control}b` },
        encoding: 'utf8',
      });
      expect(result.status).toBe(2);
      expect(result.stderr).toContain('Sperrliste enthält einen Begriff mit Steuerzeichen (nicht erlaubt), Abbruch.');
      expect(result.stderr + result.stdout).not.toContain(secret);
    }
  });
});

describe('public-scan meldet Verstöße (AK-2, AK-24)', () => {
  it.each(Object.entries(violations))('%s', (_name, content) => {
    const result = scanText(content);
    expect(result.exitCode).toBe(1);
    expect(result.ruleIds.length).toBeGreaterThan(0);
  });

  it('ordnet die Funde den eigenen Regeln zu', () => {
    expect(scanText(violations.ipv4).ruleIds).toContain('codeslage-ipv4');
    expect(scanText(violations.ipv6).ruleIds).toContain('codeslage-ipv6');
    expect(scanText(violations.email).ruleIds).toContain('codeslage-email');
    expect(scanText(violations.blockTerm).ruleIds).toContain('codeslage-blocklist');
  });
});

describe('public-scan lässt Erlaubtes durch', () => {
  it.each(Object.entries(allowed))('%s', (_name, content) => {
    expect(scanText(content)).toEqual({ exitCode: 0, ruleIds: [] });
  });
});

// Private Repos wie internal enthalten Internes mit Absicht: dort nur Secrets, ohne Sperrliste (Plan 05 v4.6).
describe('public-scan --secrets-only für private Repos', () => {
  it('findet weiter Tokens', () => {
    const result = scanText(violations.token, ['--secrets-only']);
    expect(result.exitCode).toBe(1);
    expect(result.ruleIds.length).toBeGreaterThan(0);
    expect(result.ruleIds.some((id) => id.startsWith('codeslage-'))).toBe(false);
  });

  it.each(['ipv4', 'ipv6', 'email', 'blockTerm'] as const)('lässt %s durch', (name) => {
    expect(scanText(violations[name], ['--secrets-only'])).toEqual({ exitCode: 0, ruleIds: [] });
  });

  it('lehnt --secrets-only zusammen mit --require-blocklist ab', () => {
    expect(scanText(allowed.versions, ['--secrets-only', '--require-blocklist']).exitCode).toBe(2);
  });
});

// Plan 05, T-22: Der zentrale Historien-Scan in platform scannt fremde Repos aus einem anderen Ordner. Ein Fund, den
// das Repo selbst per .gitleaksignore freigegeben hat (Review im PR), gilt dort genauso wie in dessen eigener CI.
describe('public-scan git: .gitleaksignore des gescannten Repos', () => {
  function repoWithToken(): { target: string; report: string } {
    const dir = mkdtempSync(join(tmpdir(), 'public-scan-'));
    tempDirs.push(dir);
    const target = join(dir, 'ziel');
    const git = (...args: string[]) => spawnSync('git', ['-C', target, ...args], { encoding: 'utf8' });
    spawnSync('git', ['init', '-q', target]);
    git('config', 'user.name', 'Test');
    git('config', 'user.email', 'test@example.com');
    writeFileSync(join(target, 'fixture.txt'), `${violations.token}\n`);
    git('add', 'fixture.txt');
    git('commit', '-q', '-m', 'Fund');
    return { target, report: join(dir, 'report.json') };
  }

  const scanGit = (target: string, report: string) =>
    spawnSync(process.execPath, [CLI, 'git', target, '--secrets-only', '--report', report], { encoding: 'utf8' });

  it('beachtet die Freigabe im gescannten Repo, auch wenn der Scan aus einem anderen Ordner startet', () => {
    const { target, report } = repoWithToken();
    expect(scanGit(target, report).status).toBe(1);
    const [finding] = JSON.parse(readFileSync(report, 'utf8')) as { Fingerprint: string }[];
    writeFileSync(join(target, '.gitleaksignore'), `${finding?.Fingerprint ?? ''}\n`);
    expect(scanGit(target, report).status).toBe(0);
  });
});

describe('.gitignore hält Vertrauliches fern (AK-2)', () => {
  const isIgnored = (path: string) => spawnSync('git', ['check-ignore', '-q', path], { cwd: REPO_ROOT }).status === 0;

  it.each(['.env', '.env.local', '.sperrliste', 'infra/x.tfstate', 'infra/x.tfstate.backup', 'infra/.terraform/a'])(
    'ignoriert %s',
    (path) => expect(isIgnored(path)).toBe(true),
  );

  it('versioniert .env.example', () => expect(isIgnored('.env.example')).toBe(false));
});
