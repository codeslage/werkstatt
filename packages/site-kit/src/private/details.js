import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { resolvePrivateDir } from './dir.js';

/**
 * @param {unknown} value
 * @returns {value is Record<string, unknown>}
 */
function isRecord(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Vergleicht nur die Form. Bei Listen gilt der erste Beispieleintrag als Vorlage für alle Einträge.
 * Passt die Art eines Werts nicht (z. B. Text statt Liste), gilt die Angabe als fehlend;
 * Einzelwerte prüfen erst die Schemas der Bauteile.
 * @param {unknown} example
 * @param {unknown} real
 * @param {string} path
 * @param {string[]} problems
 */
function compareShape(example, real, path, problems) {
  if (Array.isArray(example)) {
    if (!Array.isArray(real)) return void problems.push(`${path}: fehlt`);
    if (example.length === 0) return;
    real.forEach((item, index) => compareShape(example[0], item, joinPath(path, String(index)), problems));
  } else if (isRecord(example)) {
    if (!isRecord(real)) return void problems.push(`${path}: fehlt`);
    for (const key of Object.keys(example)) {
      if (Object.hasOwn(real, key)) compareShape(example[key], real[key], joinPath(path, key), problems);
      else problems.push(`${joinPath(path, key)}: fehlt`);
    }
    // Der Name einer unbekannten Angabe kann selbst eine echte Angabe sein und fehlt darum in der Meldung
    if (Object.keys(real).some((key) => !Object.hasOwn(example, key))) {
      problems.push(path ? `${path}: unbekannte Angabe` : 'unbekannte Angabe');
    }
  }
}

/**
 * @param {string} path
 * @param {string} key
 * @returns {string}
 */
function joinPath(path, key) {
  return path ? `${path}.${key}` : key;
}

/**
 * @param {string} file
 * @returns {unknown}
 */
function readJson(file) {
  return JSON.parse(readFileSync(file, 'utf8'));
}

/**
 * Fehler beim Lesen können Teile der echten Angaben enthalten, darum ersetzt sie eine eigene Meldung.
 * @param {string} privateDir
 * @returns {unknown}
 */
function readPrivateDetails(privateDir) {
  try {
    return readJson(join(privateDir, 'angaben.json'));
  } catch {
    throw new Error('site-kit: angaben.json: fehlt oder ist kein gültiges JSON');
  }
}

/**
 * Liest die Beispielangaben, mit SITE_PRIVATE_DIR stattdessen die echten. Beide Dateien müssen
 * dieselben Angaben haben; die Meldung nennt nur Pfade, nie Werte.
 * @param {string} examplePath JSON-Datei mit den Beispielwerten, relativ zum Arbeitsverzeichnis
 * @returns {any}
 */
export function loadDetails(examplePath) {
  const privateDir = resolvePrivateDir();
  const example = readJson(resolve(examplePath));
  if (!privateDir) return example;
  const real = readPrivateDetails(privateDir);
  /** @type {string[]} */
  const problems = [];
  compareShape(example, real, '', problems);
  if (problems.length > 0) {
    throw new Error(problems.map((problem) => `site-kit: angaben.json: ${problem}`).join('\n'));
  }
  return real;
}
