#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import process from 'node:process';
import { commitMessage, newObjects, parseUpdates, readObjects, repoRoot, treeNames } from './git-objects.js';
import { resolvePrivateDir } from './dir.js';
import { buildMatchers, findKeys, loadImages } from './search.js';

/**
 * @param {string} file
 * @returns {unknown}
 */
function readJson(file) {
  return JSON.parse(readFileSync(file, 'utf8'));
}

/**
 * @param {{ id: string, type: string, content: Buffer }} object
 * @param {string} path erster Pfad des Objekts (nur bei Blobs)
 * @param {import('./search.js').Matcher[]} matchers
 * @param {import('./search.js').Image[]} images
 * @returns {string[]} Meldungen
 */
function scanObject({ id, type, content }, path, matchers, images) {
  if (type === 'blob') {
    const found = [
      ...findKeys(matchers, content.toString('utf8')),
      ...images.filter((image) => image.content.equals(content)).map((image) => image.key),
    ];
    // Auch der Pfad selbst kann eine echte Angabe enthalten
    const place = findKeys(matchers, path).length > 0 ? 'einem Dateinamen' : path;
    return found.map((key) => `site-kit: ${key} steht in ${place}`);
  }
  if (type === 'tree') {
    const names = treeNames(content, id.length / 2);
    return names.flatMap((name) => findKeys(matchers, name)).map((key) => `site-kit: ${key} steht in einem Dateinamen`);
  }
  if (type === 'commit') {
    return findKeys(matchers, commitMessage(content)).map((key) => `site-kit: ${key} steht in Commit-Nachricht`);
  }
  return [];
}

/**
 * @param {string} remoteName
 * @param {{ localId: string, remoteRef: string, remoteId: string }[]} updates
 * @param {string} privateDir
 * @returns {Set<string>}
 */
function findHits(remoteName, updates, privateDir) {
  const real = readJson(join(privateDir, 'angaben.json'));
  const example = readJson(join(repoRoot(), 'angaben.beispiel.json'));
  const matchers = buildMatchers(real, example);
  const images = loadImages(privateDir);
  /** @type {Map<string, string>} */
  const objects = new Map();
  for (const update of updates) {
    for (const [id, path] of newObjects(update, remoteName)) objects.set(id, path);
  }
  /** @type {Set<string>} */
  const hits = new Set();
  for (const object of readObjects([...objects.keys()])) {
    for (const message of scanObject(object, objects.get(object.id) ?? '', matchers, images)) hits.add(message);
  }
  return hits;
}

/**
 * @returns {string[]} Meldungen; leer, wenn der Push erlaubt ist
 */
function check() {
  const remoteName = process.argv[2] ?? '';
  const updates = parseUpdates(readFileSync(0, 'utf8'));
  if (updates.some((update) => update.remoteRef === 'refs/heads/main')) {
    return ['site-kit: direkte Pushes auf main sind nicht erlaubt'];
  }
  const privateDir = resolvePrivateDir();
  if (!privateDir) return ['site-kit: SITE_PRIVATE_DIR ist nicht gesetzt'];
  return [...findHits(remoteName, updates, privateDir)];
}

try {
  const messages = check();
  if (messages.length > 0) {
    process.stderr.write(`${messages.join('\n')}\n`);
    process.exitCode = 1;
  }
} catch (error) {
  // Nur eigene Meldungen sind sicher; Fehler von JSON oder Git könnten Teile von Werten enthalten
  const known = error instanceof Error && error.message.startsWith('site-kit: ');
  process.stderr.write(`${known ? error.message : 'site-kit: Prüfung fehlgeschlagen'}\n`);
  process.exitCode = 1;
}
