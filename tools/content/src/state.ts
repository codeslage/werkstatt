import { execFileSync } from 'node:child_process';

// State of publication per post on its own branch (ADR 0017, AK-11). It is the only source for
// "published": a note `in-arbeit` is pushed before LinkedIn is called, and a push that is not a
// fast-forward means another run got there first, so this run stops.

const BRANCH = 'content-state';
const FILE = 'zustand.json';

export type Entry =
  | { zustand: 'in-arbeit'; am: string }
  | { zustand: 'veroeffentlicht'; am: string; kennung: string; link: string }
  | { zustand: 'fehlgeschlagen'; am: string; grund: string }
  | { zustand: 'verworfen'; am: string };

export type Entries = Record<string, Entry>;

export interface LoadedState {
  entries: Entries;
  /** Commit the entries were read from; missing while the branch does not exist yet. */
  head?: string;
}

const FIELDS: Record<Entry['zustand'], string[]> = {
  'in-arbeit': ['am'],
  veroeffentlicht: ['am', 'kennung', 'link'],
  fehlgeschlagen: ['am', 'grund'],
  verworfen: ['am'],
};

// `neu` stands for "no entry yet".
const ALLOWED: Record<string, Entry['zustand'][]> = {
  neu: ['in-arbeit', 'verworfen'],
  fehlgeschlagen: ['in-arbeit'],
  'in-arbeit': ['veroeffentlicht', 'fehlgeschlagen'],
};

function git(repo: string, args: string[], input?: string): string {
  return execFileSync('git', ['-C', repo, ...args], {
    encoding: 'utf8',
    stdio: ['pipe', 'pipe', 'pipe'],
    ...(input === undefined ? {} : { input }),
  }).trim();
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseEntry(id: string, value: unknown): Entry {
  if (!isRecord(value)) throw new Error(`${FILE}: ${id}: kein Objekt`);
  const state = value['zustand'];
  if (typeof state !== 'string' || !Object.hasOwn(FIELDS, state)) {
    throw new Error(`${FILE}: ${id}: unbekannter Zustand „${String(state)}“`);
  }
  const fields = FIELDS[state as Entry['zustand']];
  for (const key of Object.keys(value)) {
    if (key !== 'zustand' && !fields.includes(key)) throw new Error(`${FILE}: ${id}: unbekanntes Feld ${key}`);
  }
  for (const key of fields) {
    if (typeof value[key] !== 'string') throw new Error(`${FILE}: ${id}: Feld ${key} fehlt`);
  }
  return value as Entry;
}

/** Reads `zustand.json`; anything unexpected is rejected, not repaired (Artikel VII). */
export function parseState(json: string): Entries {
  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch {
    throw new Error(`${FILE}: kein gültiges JSON`);
  }
  if (!isRecord(data)) throw new Error(`${FILE}: kein Objekt`);
  const entries: Entries = Object.create(null) as Entries;
  for (const [id, value] of Object.entries(data)) entries[id] = parseEntry(id, value);
  return entries;
}

/** Fetches the state branch from `origin`; without the branch the state is empty. */
export function loadState(repo: string): LoadedState {
  const remote = git(repo, ['ls-remote', '--heads', 'origin', BRANCH]);
  if (remote === '') return { entries: {} };
  git(repo, ['fetch', '-q', 'origin', BRANCH]);
  const head = git(repo, ['rev-parse', 'FETCH_HEAD']);
  return { entries: parseState(git(repo, ['show', `${head}:${FILE}`])), head };
}

/**
 * Commits the entries on top of the commit they were read from and pushes without force. The
 * working tree and `main` are not touched. A rejected push means a race: the caller must stop.
 * Returns the new state, to be passed to the next save of the same run.
 */
export function saveState(repo: string, loaded: LoadedState, entries: Entries, message: string): LoadedState {
  const blob = git(repo, ['hash-object', '-w', '--stdin'], `${JSON.stringify(entries, null, 2)}\n`);
  const tree = git(repo, ['mktree'], `100644 blob ${blob}\t${FILE}\n`);
  const parents = loaded.head === undefined ? [] : ['-p', loaded.head];
  const commit = git(repo, ['commit-tree', tree, ...parents, '-m', message]);
  try {
    git(repo, ['push', '-q', 'origin', `${commit}:refs/heads/${BRANCH}`]);
  } catch (error) {
    throw new Error(`Zustand: Wettlauf oder Push abgelehnt (${BRANCH}), Lauf bricht ab`, { cause: error });
  }
  return { entries, head: commit };
}

/** Applies one step; only the transitions of the plan are allowed (AK-10, AK-11, AK-13). */
export function transition(entries: Entries, id: string, next: Entry): Entries {
  const current = Object.hasOwn(entries, id) ? entries[id]?.zustand : undefined;
  const from = current ?? 'neu';
  if (!(ALLOWED[from] ?? []).includes(next.zustand)) {
    throw new Error(`Zustand ${id}: ${from} → ${next.zustand} nicht erlaubt`);
  }
  return { ...entries, [id]: next };
}
