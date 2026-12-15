import { readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { checkArchive, checkFiles, type CheckResult } from './check.ts';
import { deviation, editDistance, wordDiff } from './diff.ts';
import { parsePost } from './post.ts';

const USAGE = [
  'Aufruf: cli.ts check [--styleguide <styleguide.md>] [--werkstatt <ordner>] [--require-blocklist] <datei> […]',
  '       cli.ts check --ablage <docs/content/posts> [--require-blocklist]',
  '       cli.ts diff <entwurf.md> <fassung.md>',
  'Exit: 0 ohne Befund, 1 mit Befunden (auch fehlende Datei), 2 bei falschem Aufruf oder Einstellung',
].join('\n');

function report({ errors, notes }: CheckResult): never {
  for (const note of notes) console.log(`Hinweis: ${note}`);
  for (const error of errors) console.error(error);
  process.exit(errors.length === 0 ? 0 : 1);
}

/** Posts and protocols, or the public archive with `--ablage` (T-09). */
function check(args: string[]): never {
  const { values, positionals } = parseArgs({
    args,
    allowPositionals: true,
    options: {
      ablage: { type: 'string' },
      styleguide: { type: 'string' },
      werkstatt: { type: 'string' },
      'require-blocklist': { type: 'boolean', default: false },
    },
  });
  const { ablage, styleguide, werkstatt } = values;
  const options = {
    requireBlocklist: values['require-blocklist'],
    ...(styleguide === undefined ? {} : { styleguide }),
    ...(werkstatt === undefined ? {} : { werkstatt }),
  };
  if (ablage !== undefined) {
    if (positionals.length > 0 || styleguide !== undefined || werkstatt !== undefined) usage();
    return report(checkArchive(ablage, options));
  }
  if (positionals.length === 0) usage();
  return report(checkFiles(positionals, options));
}

function readBody(path: string): string | Error {
  try {
    return parsePost(readFileSync(path, 'utf8')).body;
  } catch (error) {
    return new Error(`${path}: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/** Shows how the approved version differs from the draft (AK-15) and the deviation (AK-16). */
function diff(draftPath: string, finalPath: string): void {
  const [draft, final] = [readBody(draftPath), readBody(finalPath)];
  if (draft instanceof Error || final instanceof Error) {
    for (const error of [draft, final]) if (error instanceof Error) console.error(error.message);
    process.exit(1);
  }
  const { changes, words } = editDistance(draft, final);
  // The rounded percentage hides small edits in long posts, so the raw values are shown too (review T-08).
  const plural = (count: number, one: string, many: string): string => `${String(count)} ${count === 1 ? one : many}`;
  const raw = `${plural(changes, 'Wortänderung', 'Wortänderungen')} bei ${plural(words, 'Wort', 'Wörtern')}`;
  console.log(wordDiff(draft, final));
  console.log(`Abweichung: ${String(deviation(draft, final))} % (${raw})`);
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
  if (command !== 'check') usage();
  try {
    check(paths);
  } catch (error) {
    // Configuration errors (unreadable styleguide, wrong options, scan not runnable) are no findings.
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(2);
  }
}

main();
