import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';

export interface NamedText {
  name: string;
  content: string;
}

interface PublicOptions {
  env?: NodeJS.ProcessEnv;
  /** In the internal repo the blocklist is mandatory: without it the check aborts instead of warning (AK-7). */
  requireBlocklist?: boolean;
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
  for (const { name, content } of texts) {
    if (!SAFE_NAME.test(name)) throw new Error(`Ungültiger Dateiname: ${name}`);
    writeFileSync(join(dir, name), content);
  }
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
    const flags = options.requireBlocklist === true ? ['--require-blocklist'] : [];
    const result = spawnSync(process.execPath, [PUBLIC_SCAN, 'dir', target, '--report', report, ...flags], {
      env: options.env ?? process.env,
      encoding: 'utf8',
    });
    if (result.status === 0) return [];
    if (result.status === 1) return readFindings(report);
    throw new Error(`Öffentlich-Prüfung abgebrochen: ${result.stderr.trim() || String(result.error)}`);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
