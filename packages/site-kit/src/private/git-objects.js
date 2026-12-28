import { execFileSync } from 'node:child_process';

const MAX_BUFFER = 2 ** 30;
const CHUNK = 500;
const OBJECT_ID = /^[0-9a-f]{40}(?:[0-9a-f]{24})?$/;
const ZERO_ID = /^0+$/;

/**
 * Git läuft ohne Shell. Fehler tragen den Befehl, nie Angaben aus den Dateien.
 * @param {string[]} args
 * @param {string} [input]
 * @returns {Buffer}
 */
function git(args, input) {
  return execFileSync('git', args, { input, maxBuffer: MAX_BUFFER, stdio: ['pipe', 'pipe', 'pipe'] });
}

/**
 * @param {string} id
 * @returns {boolean}
 */
function isKnownCommit(id) {
  try {
    git(['rev-parse', '--verify', '--quiet', `${id}^{commit}`]);
    return true;
  } catch (error) {
    // Exit-Code 1: das lokale Repo kennt den Commit nicht. Dann zählt nur, was die Tracking-Refs ausschließen.
    if (error instanceof Error && 'status' in error && error.status === 1) return false;
    throw error;
  }
}

/**
 * @param {string} line
 * @returns {{ localId: string, remoteRef: string, remoteId: string }}
 */
function parseUpdate(line) {
  const [, localId = '', remoteRef = '', remoteId = ''] = line.split(' ');
  if (!OBJECT_ID.test(localId) || !OBJECT_ID.test(remoteId)) throw new Error('site-kit: unerwartete Eingabe vom Push');
  return { localId, remoteRef, remoteId };
}

/**
 * @param {string} stdin Zeilen `<lokaler Ref> <lokaler Commit> <Ziel-Ref> <Ziel-Commit>`
 * @returns {{ localId: string, remoteRef: string, remoteId: string }[]}
 */
export function parseUpdates(stdin) {
  return stdin
    .split(/\r?\n/)
    .filter((line) => line !== '')
    .map(parseUpdate);
}

/**
 * @param {{ localId: string, remoteId: string }} update
 * @param {string} remoteName
 * @returns {Map<string, string>} Objekte, die das Ziel noch nicht hat, mit dem ersten Pfad (leer ohne Pfad)
 */
export function newObjects({ localId, remoteId }, remoteName) {
  // Beim Löschen eines Branches gibt es keine neuen Commits
  if (ZERO_ID.test(localId)) return new Map();
  const known = !ZERO_ID.test(remoteId) && isKnownCommit(remoteId) ? [remoteId] : [];
  const out = git(['rev-list', '--objects', localId, '--not', `--remotes=${remoteName}`, ...known]).toString('utf8');
  /** @type {Map<string, string>} */
  const objects = new Map();
  for (const line of out.split('\n')) {
    const space = line.indexOf(' ');
    if (line !== '') objects.set(space === -1 ? line : line.slice(0, space), space === -1 ? '' : line.slice(space + 1));
  }
  return objects;
}

/**
 * @param {Buffer} output
 * @returns {Generator<{ id: string, type: string, content: Buffer }>}
 */
function* parseBatch(output) {
  let position = 0;
  while (position < output.length) {
    const lineEnd = output.indexOf(0x0a, position);
    const [id = '', type = '', size = ''] = output.toString('latin1', position, lineEnd).split(' ');
    if (type === 'missing') throw new Error('site-kit: ein Git-Objekt fehlt im lokalen Repo');
    const start = lineEnd + 1;
    const end = start + Number(size);
    yield { id, type, content: output.subarray(start, end) };
    position = end + 1;
  }
}

/**
 * Liest die Objekte in Stücken, damit auch große Repos nicht auf einmal im Speicher liegen.
 * @param {string[]} ids
 * @returns {Generator<{ id: string, type: string, content: Buffer }>}
 */
export function* readObjects(ids) {
  for (let index = 0; index < ids.length; index += CHUNK) {
    yield* parseBatch(git(['cat-file', '--batch'], `${ids.slice(index, index + CHUNK).join('\n')}\n`));
  }
}

/**
 * @param {Buffer} content Inhalt eines Tree-Objekts
 * @param {number} hashLength Länge der Objekt-ID in Bytes
 * @returns {string[]} Namen der Einträge
 */
export function treeNames(content, hashLength) {
  /** @type {string[]} */
  const names = [];
  let position = 0;
  while (position < content.length) {
    const space = content.indexOf(0x20, position);
    const nul = content.indexOf(0x00, space);
    names.push(content.toString('utf8', space + 1, nul));
    position = nul + 1 + hashLength;
  }
  return names;
}

/**
 * @param {Buffer} content Inhalt eines Commit-Objekts
 * @returns {string} Nachricht ohne Kopfzeilen
 */
export function commitMessage(content) {
  const text = content.toString('utf8');
  const split = text.indexOf('\n\n');
  return split === -1 ? '' : text.slice(split + 2);
}

/**
 * @returns {string} Hauptordner des Arbeitsverzeichnisses
 */
export function repoRoot() {
  return git(['rev-parse', '--show-toplevel']).toString('utf8').trim();
}
