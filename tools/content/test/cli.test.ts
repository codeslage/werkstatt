import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { validPost } from './fixtures.ts';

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

describe('content check', () => {
  it('ist grün für einen gültigen Post', () => {
    expect(run('check', file('ok.md', validPost))).toEqual({ status: 0, stderr: '' });
  });

  it('meldet Datei und Grund und endet mit 1', () => {
    const bad = file('bad.md', validPost.replace('kanal: linkedin', 'kanal: instagram'));
    const plain = file('plain.md', 'Nur Text\n');
    const result = run('check', bad, plain);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain(`${bad}: kanal: unbekannter Kanal „instagram“`);
    expect(result.stderr).toContain(`${plain}: Frontmatter fehlt`);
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
