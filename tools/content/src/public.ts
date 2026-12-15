import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { stripVTControlCharacters } from 'node:util';

export interface NamedText {
  name: string;
  content: string;
}

interface PublicOptions {
  env?: NodeJS.ProcessEnv;
  /** In the internal repo the blocklist is mandatory: without it the check aborts instead of warning (AK-7). */
  requireBlocklist?: boolean;
  /** Receives warnings of the scan, e.g. that it ran without a blocklist, so that callers can show them. */
  onWarning?: (warning: string) => void;
}

interface Finding {
  File: string;
  StartLine: number;
  Description: string;
}

// tools/content must not import other tools (dependency rule), so public-scan runs as a process.
const PUBLIC_SCAN = join(import.meta.dirname, '..', '..', 'public-scan', 'src', 'cli.ts');
const SAFE_NAME = /^(?!\.)[\w.-]+$/;

function writeTexts(dir: string, texts: NamedText[]): void {
  const seen = new Map<string, string>();
  for (const { name, content } of texts) {
    if (!SAFE_NAME.test(name)) throw new Error(`Ungültiger Dateiname: ${name}`);
    // A second text with the same name would overwrite the first, which then goes unchecked;
    // macOS does not tell upper from lower case, so names are compared without case.
    const key = name.toLowerCase();
    const first = seen.get(key);
    if (first !== undefined) throw new Error(`Doppelter Dateiname: ${name}${first === name ? '' : ` (wie ${first})`}`);
    seen.set(key, name);
    writeFileSync(join(dir, name), content, { flag: 'wx' });
  }
}

// gitleaks may print its whole config on fatal errors, blocklist included; only a short first line is passed on.
const MAX_REASON = 200;

function abort(stderr: string, fallback: string): never {
  const first = stripVTControlCharacters(stderr)
    .split('\n')
    .find((line) => line.trim() !== '');
  throw new Error(`Öffentlich-Prüfung abgebrochen: ${(first?.trim() ?? fallback).slice(0, MAX_REASON)}`);
}

function readFindings(report: string): string[] {
  const findings = JSON.parse(readFileSync(report, 'utf8')) as Finding[];
  // gitleaks runs with --redact; the message names file, line and rule, never the matched text.
  return findings.map((finding) => `${basename(finding.File)}:${String(finding.StartLine)}: ${finding.Description}`);
}

/**
 * Checks texts against the list "Öffentlich vs. intern" via `tools/public-scan` (AK-7).
 * Returns one message per finding; throws if the scan cannot run (e.g. blocklist missing).
 */
export function checkPublic(texts: NamedText[], options: PublicOptions = {}): string[] {
  const dir = mkdtempSync(join(tmpdir(), 'content-public-'));
  try {
    const target = join(dir, 'texte');
    const report = join(dir, 'report.json');
    mkdirSync(target);
    writeTexts(target, texts);
    // Drafts and protocols are not repo content: an allow marker in them must not switch the check off.
    const flags = ['--ignore-allow', ...(options.requireBlocklist === true ? ['--require-blocklist'] : [])];
    const result = spawnSync(process.execPath, [PUBLIC_SCAN, 'dir', target, '--report', report, ...flags], {
      env: options.env ?? process.env,
      encoding: 'utf8',
    });
    for (const line of result.stderr.split('\n')) {
      if (line.startsWith('public-scan: Warnung')) options.onWarning?.(line.replace('public-scan: Warnung – ', ''));
    }
    if (result.status === 0) return [];
    // gitleaks also exits with 1 on fatal errors, then without a report.
    if (result.status === 1 && existsSync(report)) return readFindings(report);
    return abort(result.stderr, String(result.error));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
