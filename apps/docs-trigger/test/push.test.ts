import { describe, expect, it } from 'vitest';
import { parsePush } from '../src/push.js';
import { SHA, push } from './helpers.ts';

/** Kopie ohne das Feld `key`. */
function without(payload: Record<string, unknown>, key: string): Record<string, unknown> {
  return Object.fromEntries(Object.entries(payload).filter(([name]) => name !== key));
}

// Plan 05, T-36 (AK-12): Nutzdaten werden gegen ein Schema geprüft; Ungültiges wird abgelehnt, nicht repariert.
describe('parsePush', () => {
  it('liest Ref, Repo, Commit und alle Pfade', () => {
    const payload = push('quiz', ['docs/a.md']);
    (payload.commits as unknown[]).push({ added: [], modified: ['specs/b.md'], removed: ['cwk.json'] });
    expect(parsePush(payload)).toEqual({
      ref: 'refs/heads/main',
      repo: 'quiz',
      after: SHA,
      paths: ['docs/a.md', 'specs/b.md', 'cwk.json'],
      truncated: false,
    });
  });

  it('erkennt eine möglicherweise gekürzte Commit-Liste (Webhooks enthalten höchstens 2048 Commits)', () => {
    const payload = push('quiz', ['src/a.ts']);
    payload.commits = Array.from({ length: 2048 }, () => ({ added: [], modified: ['src/a.ts'], removed: [] }));
    expect(parsePush(payload)?.truncated).toBe(true);
    payload.commits = (payload.commits as unknown[]).slice(1);
    expect(parsePush(payload)?.truncated).toBe(false);
  });

  const invalid: [string, (payload: Record<string, unknown>) => unknown][] = [
    ['kein Objekt', () => 'push'],
    ['ohne ref', (p) => without(p, 'ref')],
    ['ref keine Zeichenkette', (p) => ({ ...p, ref: 1 })],
    ['ohne repository', (p) => without(p, 'repository')],
    ['Repo außerhalb der Organisation', (p) => ({ ...p, repository: { full_name: 'fremd/quiz' } })],
    ['Repo-Name mit Pfadanteil', (p) => ({ ...p, repository: { full_name: 'codeslage/../x' } })],
    ['after kein SHA', (p) => ({ ...p, after: 'main' })],
    ['commits keine Liste', (p) => ({ ...p, commits: {} })],
    ['Commit ohne Pfadliste', (p) => ({ ...p, commits: [{ added: [], modified: [] }] })],
    ['Pfad keine Zeichenkette', (p) => ({ ...p, commits: [{ added: [1], modified: [], removed: [] }] })],
  ];

  it.each(invalid)('lehnt Nutzdaten ab: %s', (_, change) => {
    expect(parsePush(change(push('quiz', ['docs/a.md'])))).toBeNull();
  });
});
