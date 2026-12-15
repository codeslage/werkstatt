import { existsSync, readFileSync } from 'node:fs';

const BLOCKLIST_RULE_ID = 'codeslage-blocklist';

/**
 * Liest die vertrauliche Sperrliste: in der CI aus der Umgebungsvariable
 * PUBLIC_BLOCKLIST (GitHub Secret), lokal aus der gitignorierten Datei.
 * Eine Zeile = ein Begriff; leere Zeilen und Kommentare (#) zählen nicht.
 */
export function readBlocklist(env: NodeJS.ProcessEnv, localFile: string): string[] {
  const raw = env.PUBLIC_BLOCKLIST ?? (existsSync(localFile) ? readFileSync(localFile, 'utf8') : '');
  return raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line !== '' && !line.startsWith('#'));
}

// Control characters (except tab) and ''' break the TOML config; gitleaks then prints all of it, blocklist included.
function hasControl(term: string): boolean {
  return [...term].some((char) => {
    const code = char.charCodeAt(0);
    return (code < 0x20 && char !== '\t') || code === 0x7f;
  });
}

/** Why a term cannot go into the config, without naming the term (it is confidential). */
export function invalidTermReason(terms: string[]): string | undefined {
  if (terms.some((term) => term.includes("'''"))) return "einen Begriff mit '''";
  if (terms.some(hasControl)) return 'einen Begriff mit Steuerzeichen';
  return undefined;
}

function escapeRegex(term: string): string {
  return term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Baut die gitleaks-Regel für die Sperrliste als TOML-Abschnitt. */
export function blocklistRule(terms: string[]): string {
  const pattern = terms.map(escapeRegex).join('|');
  return [
    '[[rules]]',
    `id = "${BLOCKLIST_RULE_ID}"`,
    'description = "Begriff aus der vertraulichen Sperrliste"',
    `regex = '''(?i)(?:${pattern})'''`,
  ].join('\n');
}
