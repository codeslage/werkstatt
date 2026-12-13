// `cwk collect` (Plan 05, T-25; AK-11, AK-14, AK-15): sammelt die Doku aller Repos als Inhalt für das Docs-Portal
// (apps/docs). Welche Site ein Repo bekommt, steht in `docs` seiner cwk.json; ohne Festlegung ist die Doku privater
// Repos intern. Vor der öffentlichen Site läuft der Öffentlich-Scan mit Pflicht-Sperrliste; ein Fund bricht ab.

import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, relative, resolve, sep } from 'node:path';
import { must, ORG, type Run } from './gh.ts';
import { parseConfig, type Visibility } from './schema.ts';
import { installationRepos, isProjectRepo } from './sync-targets.ts';

export interface CollectDocsDeps {
  run: Run;
  readToken: string;
  /** Checkout von werkstatt: eigene Doku und public-scan. */
  source: string;
  workDir: string;
  outDir: string;
  visibility: 'public' | 'internal';
  /** Umgebung für den Scan, z. B. PUBLIC_BLOCKLIST in der CI. */
  env: Record<string, string>;
}

/** Ordner mit Doku je Repo; dazu das README als Startseite des Repos. */
const DOC_DIRS = ['docs', 'specs'];
const SOURCE = 'werkstatt';

/** Erste Überschrift `# …` außerhalb von Codeblöcken, als Index der Zeile. */
function headingLine(lines: string[]): number {
  let fenced = false;
  for (const [index, line] of lines.entries()) {
    if (line.startsWith('```') || line.startsWith('~~~')) fenced = !fenced;
    else if (!fenced && line.startsWith('# ')) return index;
  }
  return -1;
}

/** Titel aus der ersten Überschrift (sonst Dateiname); eine vorhandene Frontmatter wird ersetzt. */
export function toPage(text: string, fallbackTitle: string): string {
  const body = text.replaceAll('\r\n', '\n').replace(/^---\n[\s\S]*?\n---\n/, '');
  const lines = body.split('\n');
  const index = headingLine(lines);
  const title = index === -1 ? fallbackTitle : (lines[index] ?? '').slice(2).trim();
  if (index !== -1) lines.splice(index, 1);
  return `---\ntitle: ${JSON.stringify(title)}\n---\n${lines.join('\n')}`;
}

function markdownFiles(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.md'))
    .map((entry) => join(entry.parentPath, entry.name));
}

function writePage(path: string, text: string) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, text);
}

/** Schreibt die Doku eines Repos nach `<outDir>/<repo>/`; das README wird zur Startseite des Repos. */
function copyRepo(deps: CollectDocsDeps, name: string, dir: string) {
  const target = join(deps.outDir, name);
  for (const file of DOC_DIRS.flatMap((docDir) => markdownFiles(join(dir, docDir)))) {
    writePage(join(target, relative(dir, file)), toPage(readFileSync(file, 'utf8'), basename(file, '.md')));
  }
  const readme = join(dir, 'README.md');
  const start = existsSync(readme) ? readFileSync(readme, 'utf8') : `# ${name}\n\nDoku aus \`${ORG}/${name}\`.\n`;
  writePage(join(target, 'index.md'), toPage(start, name));
}

/** Gehört die Doku des Repos auf die gewünschte Site? Ohne cwk.json gilt der Standard nach Sichtbarkeit (AK-14). */
function wanted(deps: CollectDocsDeps, dir: string, visibility: Visibility): boolean {
  const path = join(dir, 'cwk.json');
  const docs = existsSync(path)
    ? parseConfig(readFileSync(path, 'utf8'), visibility).docs
    : visibility === 'public'
      ? 'public'
      : 'internal';
  return deps.visibility === 'public' ? docs === 'public' : docs !== 'none';
}

function cloneRepos(deps: CollectDocsDeps): string[] {
  const entries = installationRepos(deps.run, deps.readToken).filter(isProjectRepo);
  const names: string[] = [];
  for (const entry of entries) {
    const dir = join(deps.workDir, entry.name);
    const args = ['repo', 'clone', `${ORG}/${entry.name}`, dir, '--', '--depth', '1', '-q'];
    must(deps.run, 'gh', args, { env: { GH_TOKEN: deps.readToken } });
    const visibility: Visibility = entry.visibility === 'public' ? 'public' : 'private';
    if (!wanted(deps, dir, visibility)) continue;
    copyRepo(deps, entry.name, dir);
    names.push(entry.name);
  }
  return names.sort();
}

function writeIndex(deps: CollectDocsDeps, repos: string[]) {
  const links = repos.map((repo) => `- [${repo}](/${repo}/)`).join('\n');
  writePage(join(deps.outDir, 'index.md'), `---\ntitle: "codeslage Doku"\n---\n\nDoku aus diesen Repos:\n\n${links}\n`);
}

/**
 * Scannt eine flache Kopie aller Seiten: gitleaks lässt Pfade wie `node_modules` oder `vendor/bundle` von sich aus
 * aus, das Portal veröffentlicht sie aber (Review PR-5a, Befund 1). Inline-Ausnahmen zählen nicht (Befund 2).
 */
function scan(deps: CollectDocsDeps) {
  // Eigener Ordner, nicht in workDir: dort liegen die Klone, ein Repo könnte `scan` heißen (Nachreview PR-5a).
  const scanDir = mkdtempSync(join(tmpdir(), 'cwk-scan-'));
  try {
    markdownFiles(deps.outDir).forEach((file, index) => {
      writeFileSync(join(scanDir, `page-${index}.md`), readFileSync(file));
    });
    const cli = join(deps.source, 'tools/public-scan/src/cli.ts');
    const args = [cli, 'dir', scanDir, '--require-blocklist', '--ignore-allow'];
    if (deps.run('node', args, { env: deps.env }).status === 0) return;
  } finally {
    rmSync(scanDir, { recursive: true, force: true });
  }
  // Kein Fund-Inhalt in der Meldung: Details stehen nur im Bericht von gitleaks (Sperrliste, Artikel VII).
  throw new Error('Öffentlich-Scan: Fund im gesammelten Inhalt, nichts wird veröffentlicht');
}

/** Datei, an der collect einen früheren eigenen Lauf erkennt; nur solche Ordner werden geleert (Befund 4). */
const MARKER = '.cwk-collect';

function prepareOut(deps: CollectDocsDeps) {
  const out = resolve(deps.outDir);
  const source = resolve(deps.source);
  if (out === source || source.startsWith(out + sep)) {
    throw new Error(`--out ${deps.outDir} darf nicht --source sein oder enthalten`);
  }
  if (existsSync(out) && readdirSync(out).length > 0 && !existsSync(join(out, MARKER))) {
    throw new Error(`--out ${deps.outDir} ist nicht leer und nicht von cwk collect angelegt`);
  }
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  writeFileSync(join(out, MARKER), '');
}

/** Sammelt die Doku ein und gibt die Namen der eingesammelten Repos zurück, werkstatt zuerst. */
export function collectDocs(deps: CollectDocsDeps): string[] {
  prepareOut(deps);
  try {
    copyRepo(deps, SOURCE, deps.source);
    const repos = [SOURCE, ...cloneRepos(deps)];
    writeIndex(deps, repos);
    if (deps.visibility === 'public') scan(deps);
    return repos;
  } catch (error) {
    // Kein nicht gescannter oder halber Inhalt bleibt liegen (Review PR-5a, Befund 3).
    rmSync(deps.outDir, { recursive: true, force: true });
    throw error;
  } finally {
    rmSync(deps.workDir, { recursive: true, force: true });
  }
}
