// Daten für `cwk status` (Plan 05, T-21) aus GitHub und der CWK-Quelle sammeln. Alles läuft mit dem Token der
// Lese-App; nur die Installation der Schreib-App fragt deren eigenes Token ab (sonst sieht man sie nicht).

import { join } from 'node:path';
import { checkProject } from './check.ts';
import { must, ORG, type Run } from './gh.ts';
import { isRecord, type Manifest, parseConfig, type Visibility } from './schema.ts';
import { readIfExists, workflows } from './source.ts';
import type { RepoState, SyncPullRequest } from './status.ts';
import { installationRepos, isProjectRepo } from './sync-targets.ts';

interface SourceAccess {
  /** Neuester Stand: Commit auf werkstatt/main. */
  latest: string;
  readSource: (sha: string, path: string) => string | undefined;
  readManifest: (sha: string) => Manifest | undefined;
  isAncestor: (older: string, newer: string) => boolean;
  behindSince: (pin: string) => string | undefined;
}

export interface CollectDeps {
  run: Run;
  workDir: string;
  /** ISO-Zeitpunkt des Laufs. */
  now: string;
  readToken: string;
  writeToken: string;
  source: SourceAccess;
  /** Letzte Erinnerung je Sync-PR, Schlüssel `<repo>#<pr>` (platform, Branch cwk-status, reminders.json). */
  reminders: Record<string, string>;
}

/** Commits ohne PR werden für diesen Zeitraum vor dem Lauf gesucht: ein verspäteter Lauf verpasst so keinen. */
const DIRECT_COMMIT_WINDOW_MS = 48 * 3_600_000;
/** `cwk secrets` schreibt das Datum der Sperrliste direkt auf main von platform; das ist kein Verstoß. */
const EXPECTED_DIRECT = { repo: 'platform', files: ['blocklist-status.json'] };

const gh = (deps: CollectDeps, args: string[]) => must(deps.run, 'gh', args, { env: { GH_TOKEN: deps.readToken } });
const lines = (text: string) =>
  text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line !== '');

function parseJson(text: string, what: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    throw new Error(`${what}: Antwort ist kein JSON`);
  }
}

function blocklistDates(deps: CollectDeps): Record<string, unknown> {
  const path = `/repos/${ORG}/platform/contents/blocklist-status.json`;
  const value = parseJson(gh(deps, ['api', '-H', 'Accept: application/vnd.github.raw', path]), 'blocklist-status.json');
  if (!isRecord(value)) throw new Error('blocklist-status.json: Objekt erwartet');
  return value;
}

function syncPullRequest(deps: CollectDeps, name: string): SyncPullRequest | undefined {
  const args = [
    'pr',
    'list',
    '-R',
    `${ORG}/${name}`,
    '--head',
    'cwk/sync',
    '--state',
    'open',
    '--json',
    'number,createdAt',
  ];
  const list = parseJson(gh(deps, args), `${name}: gh pr list`);
  const first: unknown = Array.isArray(list) ? list[0] : undefined;
  if (first === undefined) return undefined;
  if (!isRecord(first) || typeof first.number !== 'number' || typeof first.createdAt !== 'string') {
    throw new Error(`${name}: gh pr list: unerwartete Antwort`);
  }
  const lastReminder = deps.reminders[`${name}#${first.number}`];
  return { number: first.number, createdAt: first.createdAt, ...(lastReminder ? { lastReminder } : {}) };
}

/** Ersatzprüfung für private Repos (P1): Commits auf main der letzten 48 h, zu denen es keinen PR gibt. */
function directCommits(deps: CollectDeps, name: string): string[] {
  const since = new Date(Date.parse(deps.now) - DIRECT_COMMIT_WINDOW_MS).toISOString();
  const repo = `/repos/${ORG}/${name}`;
  const shas = lines(gh(deps, ['api', `${repo}/commits?sha=main&since=${since}&per_page=100`, '--jq', '.[].sha']));
  return shas.filter((sha) => {
    if (gh(deps, ['api', `${repo}/commits/${sha}/pulls`, '--jq', 'length']).trim() !== '0') return false;
    if (name !== EXPECTED_DIRECT.repo) return true;
    const files = parseJson(gh(deps, ['api', `${repo}/commits/${sha}`, '--jq', '[.files[].filename]']), sha);
    return JSON.stringify(files) !== JSON.stringify(EXPECTED_DIRECT.files);
  });
}

/** Prüfung von außen (AK-9): aktueller `cwk check` gegen main, dazu der Pin in der Historie von werkstatt/main. */
function outsideCheck(deps: CollectDeps, dir: string, pin: string, config: ReturnType<typeof parseConfig>): string[] {
  const { source } = deps;
  const inMain = (() => {
    try {
      return source.isAncestor(pin, source.latest);
    } catch {
      return false;
    }
  })();
  const pinErrors = inMain ? [] : [`Pin ${pin.slice(0, 7)} liegt nicht in werkstatt/main (z. B. aus einem Fork)`];
  const manifest = source.readManifest(pin);
  if (manifest === undefined) return [`cwk/manifest.json im Stand ${pin.slice(0, 7)} nicht lesbar`, ...pinErrors];
  const fileErrors = checkProject({
    manifest,
    config,
    readSource: (path) => source.readSource(pin, path),
    readTarget: (path) => readIfExists(join(dir, path)),
    workflows: workflows(dir),
    isAncestor: () => true,
  });
  return [...fileErrors, ...pinErrors];
}

function repoState(deps: CollectDeps, name: string, visibility: Visibility, installed: boolean): RepoState {
  const dir = join(deps.workDir, name);
  gh(deps, ['repo', 'clone', `${ORG}/${name}`, dir, '--', '--depth', '1', '-q']);
  const base = {
    name,
    visibility,
    installed,
    directCommits: visibility === 'private' ? directCommits(deps, name) : [],
  };
  const configText = readIfExists(join(dir, 'cwk.json'));
  if (configText === undefined) return { ...base, checkErrors: [] };
  const config = parseConfig(configText, visibility);
  const behindSince = deps.source.behindSince(config.cwk);
  const syncPr = syncPullRequest(deps, name);
  return {
    ...base,
    pin: config.cwk,
    checkErrors: outsideCheck(deps, dir, config.cwk, config),
    ...(behindSince ? { behindSince } : {}),
    ...(syncPr ? { syncPr } : {}),
  };
}

export function collectStatus(deps: CollectDeps): RepoState[] {
  const repos = installationRepos(deps.run, deps.readToken).filter(isProjectRepo);
  const installed = new Set(installationRepos(deps.run, deps.writeToken).map((entry) => entry.name));
  const dates = blocklistDates(deps);
  return repos.map((entry) => {
    const visibility: Visibility = entry.visibility === 'public' ? 'public' : 'private';
    const state = repoState(deps, entry.name, visibility, installed.has(entry.name));
    const date = dates[`${ORG}/${entry.name}`];
    return typeof date === 'string' ? { ...state, blocklistDate: date } : state;
  });
}
