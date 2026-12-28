import { existsSync, realpathSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import process from 'node:process';

/**
 * @param {string} start bereits aufgelöster Pfad
 * @returns {boolean}
 */
function isInsideGitRepo(start) {
  let current = start;
  for (;;) {
    if (existsSync(join(current, '.git'))) return true;
    const parent = dirname(current);
    if (parent === current) return false;
    current = parent;
  }
}

/**
 * Gemeinsame Prüfung für loadDetails, siteKit() und den Push-Hook. Die Fehlermeldungen
 * nennen keinen Pfad und keinen Wert. Der Ordner wird über realpath geprüft, damit ein
 * Verweis in ein Git-Repo nicht durchrutscht.
 * @param {NodeJS.ProcessEnv} [env]
 * @returns {string | undefined} aufgelöster Pfad des privaten Ordners, `undefined` ohne SITE_PRIVATE_DIR
 */
export function resolvePrivateDir(env = process.env) {
  const configured = env.SITE_PRIVATE_DIR;
  if (!configured) return undefined;
  if (env.CI) throw new Error('site-kit: SITE_PRIVATE_DIR ist in der CI nicht erlaubt');
  if (!existsSync(configured) || !statSync(configured).isDirectory()) {
    throw new Error('site-kit: SITE_PRIVATE_DIR zeigt auf keinen vorhandenen Ordner');
  }
  const resolved = realpathSync(configured);
  if (isInsideGitRepo(resolved)) throw new Error('site-kit: SITE_PRIVATE_DIR liegt in einem Git-Repo');
  return resolved;
}
