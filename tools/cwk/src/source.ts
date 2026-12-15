// Zugriff auf Dateien und auf die CWK-Quelle (ein Checkout von werkstatt) für die Unterbefehle von `cwk`. Gelesen wird
// per `git show` aus einem Stand, nie aus dem Arbeitsverzeichnis: fremde Änderungen im Checkout zählen nicht.

import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { type Manifest, parseManifest } from './schema.ts';

export const readIfExists = (path: string) => (existsSync(path) ? readFileSync(path, 'utf8') : undefined);

export function git(dir: string, args: string[]) {
  return spawnSync('git', ['-C', dir, ...args], { encoding: 'utf8' });
}

/** Kommt der Stand `newer` in werkstatt nach `older`? Exit 1 heißt nein, alles andere ist ein Fehler. */
export function isAncestor(source: string, older: string, newer: string): boolean {
  const result = git(source, ['merge-base', '--is-ancestor', older, newer]);
  if (result.status === 0 || result.status === 1) return result.status === 0;
  throw new Error(`git merge-base in ${source}: ${result.stderr.trim()}`);
}

/** Alle Workflow-Dateien eines Checkouts, für die Prüfung der `uses:`-Pins. */
export function workflows(project: string) {
  const dir = join(project, '.github', 'workflows');
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((name) => /\.ya?ml$/.test(name))
    .map((name) => ({ path: `.github/workflows/${name}`, text: readFileSync(join(dir, name), 'utf8') }));
}

/** Datei aus werkstatt im Stand `sha`, unabhängig vom Arbeitsverzeichnis; undefined, wenn sie dort fehlt. */
export function showSource(source: string, sha: string, path: string): string | undefined {
  const result = git(source, ['show', `${sha}:${path}`]);
  if (result.status === 0) return result.stdout;
  if (/does not exist|exists on disk, but not in|invalid object name|bad revision/.test(result.stderr))
    return undefined;
  throw new Error(`git show ${sha}:${path}: ${result.stderr.trim()}`);
}

/** Manifest im Stand `sha`; undefined, wenn es dort nicht lesbar ist. */
export function manifestAt(source: string, sha: string): Manifest | undefined {
  const text = showSource(source, sha, 'cwk/manifest.json');
  return text === undefined ? undefined : parseManifest(text);
}

/** Neuester Stand von werkstatt/main, auch wenn der Checkout auf einem anderen Branch steht. */
export function latestCwk(source: string): string {
  // Mit voller Historie: Sync und Status lesen auch Manifeste und Daten früherer Stände (T-48, T-21).
  const shallow = git(source, ['rev-parse', '--is-shallow-repository']).stdout.trim() === 'true';
  const fetched = git(source, ['fetch', '-q', ...(shallow ? ['--unshallow'] : []), 'origin', 'main']);
  if (fetched.status !== 0) throw new Error(`git fetch in ${source}: ${fetched.stderr.trim()}`);
  const sha = git(source, ['rev-parse', 'origin/main']).stdout.trim();
  if (!/^[0-9a-f]{40}$/.test(sha)) throw new Error(`origin/main in ${source} nicht lesbar`);
  return sha;
}

/** Zeitpunkt des ältesten Commits nach `pin` bis `latest`; undefined, wenn `pin` schon der neueste Stand ist. */
export function behindSince(source: string, pin: string, latest: string): string | undefined {
  const list = git(source, ['rev-list', '--reverse', `${pin}..${latest}`]);
  if (list.status !== 0) throw new Error(`git rev-list ${pin}..${latest}: ${list.stderr.trim()}`);
  const first = list.stdout.split('\n')[0]?.trim();
  if (!first) return undefined;
  return git(source, ['show', '-s', '--format=%cI', first]).stdout.trim();
}
