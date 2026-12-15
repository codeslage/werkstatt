import { readFileSync } from 'node:fs';
import { deviation, wordDiff } from './diff.ts';
import { parsePost } from './post.ts';
import { validatePost } from './schema.ts';

const USAGE = 'Aufruf: cli.ts check <post.md> […] | cli.ts diff <entwurf.md> <fassung.md>';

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

/** Shows how the approved version differs from the draft (AK-15) and the deviation (AK-16). */
function diff(draftPath: string, finalPath: string): void {
  const [draft, final] = [draftPath, finalPath].map((path) => parsePost(readFileSync(path, 'utf8')).body);
  console.log(wordDiff(draft ?? '', final ?? ''));
  console.log(`Abweichung: ${String(deviation(draft ?? '', final ?? ''))} %`);
}

function usage(): never {
  console.error(USAGE);
  process.exit(2);
}

function main(): void {
  const [command, ...paths] = process.argv.slice(2);
  if (command === 'diff') {
    const [draft, final] = paths;
    if (paths.length !== 2 || draft === undefined || final === undefined) usage();
    diff(draft, final);
    return;
  }
  if (command !== 'check' || paths.length === 0) usage();
  const errors = check(paths);
  for (const error of errors) console.error(error);
  process.exit(errors.length === 0 ? 0 : 1);
}

main();
