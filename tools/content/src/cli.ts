import { readFileSync } from 'node:fs';
import { parsePost } from './post.ts';
import { validatePost } from './schema.ts';

const USAGE = 'Aufruf: cli.ts check <post.md> […]';

/** Prüft Post-Dateien; Ergebnis: Fehlermeldungen mit Dateiname. */
function check(paths: string[]): string[] {
  return paths.flatMap((path) => {
    try {
      return validatePost(parsePost(readFileSync(path, 'utf8')).fields).map((error) => `${path}: ${error}`);
    } catch (error) {
      return [`${path}: ${error instanceof Error ? error.message : String(error)}`];
    }
  });
}

function main(): void {
  const [command, ...paths] = process.argv.slice(2);
  if (command !== 'check' || paths.length === 0) {
    console.error(USAGE);
    process.exit(2);
  }
  const errors = check(paths);
  for (const error of errors) console.error(error);
  process.exit(errors.length === 0 ? 0 : 1);
}

main();
