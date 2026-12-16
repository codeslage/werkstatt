// Plan 05, T-36: Schema-Prüfung des Push-Ereignisses (Artikel VII). Gelesen werden nur Ref, Repo, Commit und Pfade;
// alles andere (Absender, Nachrichten) bleibt unbeachtet. Ungültiges ergibt null und wird abgelehnt.

const REPO = /^codeslage\/([A-Za-z0-9_.-]+)$/;
const SHA = /^[0-9a-f]{40}$/;
// Ein Push-Webhook enthält höchstens 2048 Commits; bei voller Liste können Pfade fehlen (Review PR-7, Befund 3).
const MAX_COMMITS = 2048;

/**
 * @typedef {object} Push
 * @property {string} ref
 * @property {string} repo Repo-Name ohne Organisation
 * @property {string} after Commit nach dem Push
 * @property {string[]} paths alle hinzugefügten, geänderten und gelöschten Pfade
 * @property {boolean} truncated Commit-Liste gekürzt, Pfade unvollständig
 */

/** @param {unknown} value @returns {value is Record<string, unknown>} */
function isRecord(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** @param {unknown} value @returns {value is string[]} */
function isStringList(value) {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

/** @param {unknown} commit @returns {string[] | null} */
function commitPaths(commit) {
  if (!isRecord(commit)) return null;
  const { added, modified, removed } = commit;
  if (!isStringList(added) || !isStringList(modified) || !isStringList(removed)) return null;
  return [...added, ...modified, ...removed];
}

/**
 * Alle Pfade der Commits; null, wenn ein Commit nicht dem Schema entspricht.
 * @param {unknown[]} commits
 * @returns {string[] | null}
 */
function allPaths(commits) {
  const paths = [];
  for (const commit of commits) {
    const list = commitPaths(commit);
    if (!list) return null;
    paths.push(...list);
  }
  return paths;
}

/** @param {unknown} repository @returns {string | null} */
function repoName(repository) {
  const name = isRecord(repository) ? REPO.exec(String(repository.full_name))?.[1] : undefined;
  return name && !name.includes('..') ? name : null;
}

/**
 * @param {unknown} payload
 * @returns {Push | null}
 */
export function parsePush(payload) {
  if (!isRecord(payload) || !Array.isArray(payload.commits)) return null;
  const { ref, after } = payload;
  const repo = repoName(payload.repository);
  const paths = allPaths(payload.commits);
  if (typeof ref !== 'string' || typeof after !== 'string' || !SHA.test(after) || !repo || !paths) return null;
  return { ref, repo, after, paths, truncated: payload.commits.length >= MAX_COMMITS };
}
