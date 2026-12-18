import { spawnSync } from 'node:child_process';
import {
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  readlinkSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

// Runs install.sh against a fake repo and a fake HOME, so the real ~/.claude is never touched.
const SCRIPT = join(import.meta.dirname, 'install.sh');

let root: string;
let home: string;
let repo: string;
let internal: string;

function run(): ReturnType<typeof spawnSync<string>> {
  return spawnSync('bash', [SCRIPT, '--repo', repo, '--internal', internal], {
    env: { ...process.env, HOME: home },
    encoding: 'utf8',
  });
}

function install(): string {
  const result = run();
  expect(result.stderr).toBe('');
  expect(result.status).toBe(0);
  return result.stdout;
}

function claudeFile(name: string): string {
  return readFileSync(join(home, '.claude', name), 'utf8');
}

function backups(): string[] {
  const dir = join(home, '.claude', 'config-backups');
  try {
    return readdirSync(dir, { recursive: true }).map(String);
  } catch {
    return [];
  }
}

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'claude-config-'));
  home = join(root, 'home');
  repo = join(root, 'werkstatt');
  internal = join(root, 'internal');
  mkdirSync(home);
  mkdirSync(join(repo, 'claude-config', 'skills', 'demo'), { recursive: true });
  writeFileSync(join(repo, 'claude-config', 'CLAUDE.md'), '# Personal\n');
  writeFileSync(join(repo, 'claude-config', 'settings.json'), '{ "permissions": { "deny": ["Read(**/.env)"] } }\n');
  writeFileSync(join(repo, 'claude-config', 'skills', 'demo', 'SKILL.md'), '# Demo\n');
});

afterEach(() => rmSync(root, { recursive: true, force: true }));

describe('install.sh: CLAUDE.md and settings', () => {
  it('imports only the public CLAUDE.md when the private repo is missing', () => {
    install();
    const lines = claudeFile('CLAUDE.md').trim().split('\n');
    expect(lines.filter((line) => line.startsWith('@'))).toEqual([`@${repo}/claude-config/CLAUDE.md`]);
  });

  it('also imports claude/local.md from the private repo when it exists', () => {
    mkdirSync(join(internal, 'claude'), { recursive: true });
    writeFileSync(join(internal, 'claude', 'local.md'), '# Local\n');
    install();
    expect(claudeFile('CLAUDE.md')).toContain(`@${internal}/claude/local.md\n`);
  });

  it('backs up an existing CLAUDE.md and merges settings, keeping keys of this machine', () => {
    mkdirSync(join(home, '.claude'));
    writeFileSync(join(home, '.claude', 'CLAUDE.md'), 'old content\n');
    writeFileSync(
      join(home, '.claude', 'settings.json'),
      '{ "model": "local", "permissions": { "allow": ["Bash(ls)"] } }\n',
    );
    install();
    expect(backups().filter((path) => path.endsWith('CLAUDE.md'))).toHaveLength(1);
    expect(JSON.parse(claudeFile('settings.json'))).toEqual({
      model: 'local',
      permissions: { allow: ['Bash(ls)'], deny: ['Read(**/.env)'] },
    });
  });
});

describe('install.sh: skills, backups and reruns', () => {
  it('links skills into ~/.claude/skills', () => {
    install();
    const link = join(home, '.claude', 'skills', 'demo');
    expect(lstatSync(link).isSymbolicLink()).toBe(true);
    expect(readlinkSync(link)).toBe(join(repo, 'claude-config', 'skills', 'demo'));
  });

  it('leaves an invalid settings.json untouched and fails', () => {
    mkdirSync(join(home, '.claude'));
    writeFileSync(join(home, '.claude', 'settings.json'), '{ "model": "x",');
    expect(run().status).not.toBe(0);
    expect(claudeFile('settings.json')).toBe('{ "model": "x",');
    expect(backups().filter((path) => path.endsWith('settings.json'))).toEqual([]);
  });

  it('backs up a different skill of the same name before linking', () => {
    mkdirSync(join(home, '.claude', 'skills', 'demo'), { recursive: true });
    writeFileSync(join(home, '.claude', 'skills', 'demo', 'SKILL.md'), '# Other\n');
    install();
    expect(lstatSync(join(home, '.claude', 'skills', 'demo')).isSymbolicLink()).toBe(true);
    expect(backups().filter((path) => path.endsWith(join('demo', 'SKILL.md')))).toHaveLength(1);
  });

  it('never reuses a backup folder, even within the same second', () => {
    mkdirSync(join(home, '.claude'));
    writeFileSync(join(home, '.claude', 'CLAUDE.md'), 'first\n');
    install();
    writeFileSync(join(home, '.claude', 'CLAUDE.md'), 'second\n');
    install();
    const saved = backups().filter((path) => path.endsWith('CLAUDE.md'));
    expect(saved).toHaveLength(2);
  });

  it('changes and backs up nothing on a second run', () => {
    install();
    const before = backups();
    const output = install();
    expect(output).not.toMatch(/^(written|linked|backed up):/m);
    expect(backups()).toEqual(before);
  });
});
