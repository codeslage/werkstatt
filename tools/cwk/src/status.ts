// `cwk status` (Plan 05, T-21; AK-4, AK-7, AK-9, AK-10, AK-26): bewertet den Zustand aller Projekt-Repos für die
// nächtliche Übersicht. Reine Logik ohne GitHub, damit Uhrzeiten und Tage mit Beispielen testbar sind; die Daten
// sammelt status-collect.ts. Jeder Eintrag in `errors` macht den Lauf rot und damit eine Mail an den Inhaber.

import type { Visibility } from './schema.ts';

export interface SyncPullRequest {
  number: number;
  /** ISO-Zeitpunkt, zu dem der PR angelegt wurde. */
  createdAt: string;
  /** Datum (JJJJ-MM-TT) der letzten Erinnerung, falls es eine gab. */
  lastReminder?: string;
}

export interface RepoState {
  name: string;
  visibility: Visibility;
  /** `cwk` aus cwk.json auf main; fehlt, wenn das Repo nicht angebunden ist. */
  pin?: string;
  /** Ist das Repo in der Installation der Schreib-App? */
  installed: boolean;
  syncPr?: SyncPullRequest;
  /** ISO-Zeitpunkt des ältesten Commits in werkstatt/main nach dem Pin; fehlt, wenn das Repo aktuell ist. */
  behindSince?: string;
  /** Fehler aus dem aktuellen `cwk check` gegen main (Prüfung von außen). */
  checkErrors: string[];
  /** Nur private Repos: Commits auf main, die nicht aus einem PR stammen (Ersatzprüfung, P1). */
  directCommits: string[];
  /** Datum aus platform/blocklist-status.json. */
  blocklistDate?: string;
  /** Nur private Repos: Stand von main, bis zu dem die Ersatzprüfung jetzt geprüft hat. */
  mainSha?: string;
  /** Die Daten des Repos waren nicht lesbar (z. B. ungültige cwk.json); die übrigen Repos laufen weiter. */
  failure?: string;
}

/** Zustand zwischen den Läufen, auf dem Branch cwk-status von platform (Plan 05 v4.7). */
export interface StatusState {
  /** Letzte Erinnerung je Sync-PR, Schlüssel `<repo>#<pr>`, Wert JJJJ-MM-TT. */
  reminders: Record<string, string>;
  /** Zuletzt geprüfter Stand von main je privatem Repo (Ersatzprüfung P1). */
  checked: Record<string, string>;
}

interface Reminder {
  repo: string;
  pr: number;
  date: string;
}

export interface StatusInput {
  repos: RepoState[];
  /** ISO-Zeitpunkt des Laufs. */
  now: string;
  /** Neuester Stand: Commit auf werkstatt/main. */
  latest: string;
}

export interface StatusResult extends StatusInput {
  errors: string[];
  reminders: Reminder[];
  /** Neuer geprüfter Stand von main je privatem Repo. */
  checked: Record<string, string>;
}

const REMINDER_AFTER_DAYS = 14;
const REMINDER_EVERY_DAYS = 7;
const BEHIND_DAYS = 14;
const WRITE_APP = 'codeslage-cwk';

const dateOf = (iso: string) => iso.slice(0, 10);

/** Meldung für einen Pin, der nicht in werkstatt/main liegt; die Übersicht zeigt den Rückstand dann als unbekannt. */
export const pinNotInMain = (pin: string) =>
  `Pin ${pin.slice(0, 7)} liegt nicht in werkstatt/main (z. B. aus einem Fork)`;

/** Kalendertage zwischen zwei Zeitpunkten (UTC), unabhängig von der Uhrzeit. */
function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(dateOf(to)) - Date.parse(dateOf(from))) / 86_400_000);
}

function installationErrors(repo: RepoState): string[] {
  if (repo.visibility === 'public' && !repo.installed)
    return [`öffentlich, aber nicht in der Installation von ${WRITE_APP}`];
  if (repo.visibility === 'private' && repo.installed)
    return [`privat, aber in der Installation von ${WRITE_APP} (P1)`];
  return [];
}

/** Erinnerung nach 14 Tagen, danach wöchentlich; eine ausgefallene holt der nächste Lauf nach (AK-26). */
function reminderDue(pr: SyncPullRequest, now: string): boolean {
  if (daysBetween(pr.createdAt, now) < REMINDER_AFTER_DAYS) return false;
  return pr.lastReminder === undefined || daysBetween(pr.lastReminder, now) >= REMINDER_EVERY_DAYS;
}

function privateErrors(repo: RepoState, now: string): string[] {
  if (repo.visibility !== 'private') return [];
  const commits = repo.directCommits.map((sha) => `Commit ${sha} auf main ohne PR (P1)`);
  const behindDays = repo.behindSince === undefined ? 0 : daysBetween(repo.behindSince, now);
  const behind =
    repo.syncPr === undefined && behindDays >= BEHIND_DAYS
      ? [`liegt seit ${behindDays} Tagen hinter dem neuesten CWK-Stand (P5)`]
      : [];
  return [...commits, ...behind];
}

function repoErrors(repo: RepoState, now: string): string[] {
  if (repo.failure !== undefined) return [repo.failure, ...installationErrors(repo)];
  if (repo.pin === undefined) {
    return [
      'nicht angebunden, cwk.json fehlt',
      ...installationErrors(repo),
      ...repo.checkErrors,
      ...privateErrors(repo, now),
    ];
  }
  const pr = repo.syncPr;
  const reminder =
    pr !== undefined && reminderDue(pr, now)
      ? [`Sync-PR #${pr.number} seit ${daysBetween(pr.createdAt, now)} Tagen offen (Erinnerung)`]
      : [];
  return [...installationErrors(repo), ...repo.checkErrors, ...privateErrors(repo, now), ...reminder];
}

export function evaluateStatus(input: StatusInput): StatusResult {
  const errors = input.repos.flatMap((repo) => repoErrors(repo, input.now).map((error) => `${repo.name}: ${error}`));
  const reminders = input.repos.flatMap((repo) =>
    repo.pin !== undefined && repo.syncPr !== undefined && reminderDue(repo.syncPr, input.now)
      ? [{ repo: repo.name, pr: repo.syncPr.number, date: dateOf(input.now) }]
      : [],
  );
  const checked = Object.fromEntries(
    input.repos.flatMap((repo) => (repo.mainSha === undefined ? [] : [[repo.name, repo.mainSha]])),
  );
  return { ...input, errors, reminders, checked };
}

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const SHA = /^[0-9a-f]{40}$/;

const isMap = (value: unknown, key: RegExp, entry: RegExp): value is Record<string, string> =>
  typeof value === 'object' &&
  value !== null &&
  !Array.isArray(value) &&
  Object.entries(value).every(([name, text]) => key.test(name) && typeof text === 'string' && entry.test(text));

/** Liest den Zustand; fehlt er, gab es noch keinen Lauf. Ungültiges wird abgelehnt, nicht repariert (Artikel VII). */
export function parseState(text: string | undefined, path: string): StatusState {
  if (text === undefined) return { reminders: {}, checked: {} };
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    throw new Error(`${path}: kein gültiges JSON`);
  }
  const record = (typeof value === 'object' && value !== null ? value : {}) as Record<string, unknown>;
  const valid =
    !Array.isArray(value) && isMap(record.reminders, /^[\w.-]+#\d+$/, DATE) && isMap(record.checked, /^[\w.-]+$/, SHA);
  if (!valid)
    throw new Error(
      `${path}: ungültig, erwartet { reminders: { "<repo>#<pr>": JJJJ-MM-TT }, checked: { <repo>: <SHA> } }`,
    );
  return { reminders: record.reminders as Record<string, string>, checked: record.checked as Record<string, string> };
}

function behindText(repo: RepoState, now: string): string {
  if (repo.pin === undefined) return '–';
  if (repo.checkErrors.includes(pinNotInMain(repo.pin))) return 'unbekannt';
  return repo.behindSince === undefined ? 'aktuell' : `${daysBetween(repo.behindSince, now)} Tage`;
}

function overviewRow(repo: RepoState, now: string): string {
  const visibility = repo.visibility === 'public' ? 'öffentlich' : 'privat';
  const pin =
    repo.failure !== undefined ? 'nicht lesbar' : repo.pin === undefined ? 'nicht angebunden' : repo.pin.slice(0, 7);
  const behind = behindText(repo, now);
  const pr = repo.syncPr === undefined ? '–' : `#${repo.syncPr.number} seit ${dateOf(repo.syncPr.createdAt)}`;
  return `| ${repo.name} | ${visibility} | ${pin} | ${behind} | ${pr} | ${repo.blocklistDate ?? 'fehlt'} |`;
}

/** Übersicht als Markdown-Tabelle (AK-10), für die Zusammenfassung des Laufs und später das interne Portal. */
export function renderOverview(result: StatusResult): string {
  const header = [
    '| Repo | Sichtbarkeit | CWK-Stand | Rückstand | Sync-PR | Sperrliste |',
    '| --- | --- | --- | --- | --- | --- |',
  ];
  return [...header, ...result.repos.map((repo) => overviewRow(repo, result.now)), ''].join('\n');
}
