import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { blocklistRule, readBlocklist } from './blocklist.ts';

const REPO_ROOT = join(import.meta.dirname, '..', '..', '..');
const USAGE =
  'Aufruf: cli.ts <dir|git|staged> [Pfad] [--report <Datei>] [--require-blocklist | --secrets-only] [--ignore-allow]';
/** Nur die Secret-Regeln von gitleaks, ohne eigene Regeln und Sperrliste: für private Repos (Plan 05 v4.6). */
const SECRETS_ONLY = '[extend]\nuseDefault = true\n';

/** Grundkonfiguration plus Sperrlisten-Regel, als Inhalt für GITLEAKS_CONFIG_TOML. */
function buildConfig(requireBlocklist: boolean): string {
  const base = readFileSync(join(REPO_ROOT, '.gitleaks.toml'), 'utf8');
  const terms = readBlocklist(process.env, join(REPO_ROOT, '.sperrliste'));
  // ''' would end the TOML string; gitleaks then prints the whole config, blocklist included.
  if (terms.some((term) => term.includes("'''"))) {
    console.error("public-scan: Sperrliste enthält einen Begriff mit ''' (nicht erlaubt), Abbruch.");
    process.exit(2);
  }
  if (terms.length > 0) return `${base}\n${blocklistRule(terms)}\n`;
  if (requireBlocklist) {
    console.error('public-scan: Sperrliste fehlt (PUBLIC_BLOCKLIST bzw. .sperrliste), Abbruch.');
    process.exit(2);
  }
  console.warn('public-scan: Warnung – keine Sperrliste gefunden, geprüft wird ohne sie.');
  return base;
}

function gitleaksArgs(mode: string, path: string): string[] {
  if (mode === 'dir') return ['dir', path];
  if (mode === 'git') return ['git', path, '--log-opts=--all'];
  if (mode === 'staged') return ['git', '--pre-commit', '--staged', path];
  console.error(USAGE);
  process.exit(2);
}

function main(): void {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: {
      report: { type: 'string' },
      'require-blocklist': { type: 'boolean', default: false },
      'secrets-only': { type: 'boolean', default: false },
      // Inline-Ausnahmen (gitleaks:allow) nicht beachten: für fremden Inhalt, der erst durch das Portal öffentlich wird.
      'ignore-allow': { type: 'boolean', default: false },
    },
  });
  if (values['secrets-only'] && values['require-blocklist']) {
    console.error(USAGE);
    process.exit(2);
  }
  const [mode = '', path = REPO_ROOT] = positionals;
  const report = values.report ? ['--report-format', 'json', '--report-path', values.report] : [];
  const ignoreAllow = values['ignore-allow'] ? ['--ignore-gitleaks-allow'] : [];
  const args = [...gitleaksArgs(mode, path), '--no-banner', '--redact', '--exit-code', '1', ...report, ...ignoreAllow];
  const result = spawnSync('gitleaks', args, {
    stdio: 'inherit',
    env: {
      ...process.env,
      GITLEAKS_CONFIG_TOML: values['secrets-only'] ? SECRETS_ONLY : buildConfig(values['require-blocklist']),
    },
  });
  if (result.error) {
    console.error(`public-scan: gitleaks konnte nicht gestartet werden: ${result.error.message}`);
    process.exit(2);
  }
  process.exit(result.status ?? 2);
}

main();
