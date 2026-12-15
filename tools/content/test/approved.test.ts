import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { approvedPosts } from '../src/approved.ts';

const repo = mkdtempSync(join(tmpdir(), 'content-approved-'));
afterAll(() => {
  rmSync(repo, { recursive: true, force: true });
});

function git(date: string, ...args: string[]): void {
  execFileSync('git', ['-C', repo, '-c', 'user.name=t', '-c', 'user.email=t@t', ...args], {
    env: { ...process.env, GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date },
    stdio: 'ignore',
  });
}

function addPost(id: string, text: string): void {
  mkdirSync(join(repo, 'content/posts'), { recursive: true });
  writeFileSync(join(repo, 'content/posts', `${id}.md`), text);
  git('2026-12-01T10:00:00+01:00', 'add', '.');
}

describe('Abgenommen ist, was auf main steht (AK-8)', () => {
  git('2026-12-01T09:00:00+01:00', 'init', '-q', '-b', 'main');
  git('2026-12-01T09:00:00+01:00', 'commit', '-q', '--allow-empty', '-m', 'start');
  git('2026-12-01T09:00:00+01:00', 'checkout', '-q', '-b', 'post-a');
  addPost('a', 'Post A\n');
  git('2026-12-01T10:00:00+01:00', 'commit', '-q', '-m', 'Entwurf A');
  git('2026-12-01T10:00:00+01:00', 'checkout', '-q', 'main');
  git('2026-12-02T18:30:00+01:00', 'merge', '-q', '--no-ff', '-m', 'Abnahme A', 'post-a');
  git('2026-12-02T18:30:00+01:00', 'checkout', '-q', '-b', 'post-b');
  addPost('b', 'Post B\n');
  git('2026-12-03T10:00:00+01:00', 'commit', '-q', '-m', 'Entwurf B (offener PR)');
  git('2026-12-03T10:00:00+01:00', 'checkout', '-q', 'main');

  it('liest nur Posts auf main; ein Post in einem offenen PR ist nicht dabei', () => {
    expect(approvedPosts(repo, 'content/posts', 'main').map((post) => post.path)).toEqual(['content/posts/a.md']);
  });

  it('nimmt als Abnahme den Commit, mit dem die Datei auf main kam, nicht den des Entwurfs', () => {
    const [post] = approvedPosts(repo, 'content/posts', 'main');
    expect(post?.text).toBe('Post A\n');
    expect(post?.approvedAt.toISOString()).toBe('2026-12-02T17:30:00.000Z');
  });

  it('nimmt nach einer Änderung auf main deren Zeit', () => {
    git('2026-12-04T09:00:00+01:00', 'checkout', '-q', '-b', 'verschieben');
    writeFileSync(join(repo, 'content/posts/a.md'), 'Post A, verschoben\n');
    git('2026-12-04T09:00:00+01:00', 'commit', '-q', '-am', 'Verschieben');
    git('2026-12-04T09:00:00+01:00', 'checkout', '-q', 'main');
    git('2026-12-05T08:15:00+01:00', 'merge', '-q', '--no-ff', '-m', 'Abnahme Verschieben', 'verschieben');
    expect(approvedPosts(repo, 'content/posts', 'main')[0]?.approvedAt.toISOString()).toBe('2026-12-05T07:15:00.000Z');
  });

  it('liefert eine leere Liste, wenn der Ordner auf main fehlt', () => {
    expect(approvedPosts(repo, 'content/fehlt', 'main')).toEqual([]);
  });
});

describe('Abnahme braucht die volle Historie (Review T-10/T-11)', () => {
  it('liest Dateinamen mit Umlauten', () => {
    git('2026-12-06T09:00:00+01:00', 'checkout', '-q', '-b', 'umlaut');
    addPost('über', 'Post Ü\n');
    git('2026-12-06T09:00:00+01:00', 'commit', '-q', '-m', 'Ü');
    expect(approvedPosts(repo, 'content/posts', 'umlaut').map((post) => post.path)).toContain('content/posts/über.md');
    git('2026-12-06T09:00:00+01:00', 'checkout', '-q', 'main');
  });

  it('bricht in einem flachen Clone ab, statt jedem Post die Zeit des letzten Commits zu geben', () => {
    const shallow = `${repo}-flach`;
    execFileSync('git', ['clone', '-q', '--depth', '1', `file://${repo}`, shallow], { stdio: 'ignore' });
    try {
      expect(() => approvedPosts(shallow, 'content/posts', 'HEAD')).toThrow('flacher Clone');
    } finally {
      rmSync(shallow, { recursive: true, force: true });
    }
  });
});
