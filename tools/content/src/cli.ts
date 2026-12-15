import { readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { approvedPosts } from './approved.ts';
import { checkArchive, checkFiles, type CheckResult } from './check.ts';
import { deviation, editDistance, wordDiff } from './diff.ts';
import { createPost, isAuthorId } from './linkedin.ts';
import { parsePost } from './post.ts';
import { checkPublic } from './public.ts';
import { publish } from './publish.ts';
import { remindMessages } from './remind.ts';
import { loadState, saveState } from './state.ts';

const USAGE = [
  'Aufruf: cli.ts check [--styleguide <styleguide.md>] [--werkstatt <ordner>] [--require-blocklist] <datei> […]',
  '       cli.ts check --ablage <docs/content/posts> [--require-blocklist]',
  '       cli.ts diff <entwurf.md> <fassung.md>',
  '       cli.ts publish --repo <ordner> [--ref origin/main] [--posts content/posts]',
  '         braucht LINKEDIN_TOKEN, LINKEDIN_AUTHOR und PUBLIC_BLOCKLIST',
  '       cli.ts remind   (liest LINKEDIN_TOKEN_EXPIRES, rot ab 7 Tagen vor Ablauf und ab 11 Monaten Alter der API-Version)',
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

/** A missing setting is no failed run: exit 2 like a wrong call. */
function requiredEnv(name: string): string {
  const value = process.env[name];
  if (value !== undefined && value !== '') return value;
  console.error(`${name} fehlt`);
  process.exit(2);
}

/** Posts every due post on `main` at most once (ADR 0017); errors make the run red. */
async function publishCommand(args: string[]): Promise<void> {
  const { values } = parseArgs({
    args,
    options: {
      repo: { type: 'string' },
      ref: { type: 'string', default: 'origin/main' },
      posts: { type: 'string', default: 'content/posts' },
    },
  });
  if (values.repo === undefined) usage();
  const repo = values.repo;
  const token = requiredEnv('LINKEDIN_TOKEN');
  const author = requiredEnv('LINKEDIN_AUTHOR');
  // Checked before anything is written: later, a note `in-arbeit` would hang for a post never sent.
  if (!isAuthorId(author)) {
    console.error('LINKEDIN_AUTHOR: ungültige Kennung (nur die Kennung aus userinfo, ohne urn:li:person:)');
    process.exit(2);
  }
  requiredEnv('PUBLIC_BLOCKLIST');
  const report = await publish({
    posts: approvedPosts(repo, values.posts, values.ref),
    now: new Date(),
    store: {
      load: () => loadState(repo),
      save: (loaded, entries, message) => saveState(repo, loaded, entries, message),
    },
    send: (text) => createPost(text, { token, author }),
    publicCheck: (id, text) => checkPublic([{ name: `${id}.md`, content: text }], { requireBlocklist: true }),
  });
  for (const line of report.published) console.log(`veröffentlicht: ${line}`);
  for (const error of report.errors) console.error(error);
  process.exit(report.errors.length === 0 ? 0 : 1);
}

function usage(): never {
  console.error(USAGE);
  process.exit(2);
}

function diffCommand(args: string[]): void {
  const [draft, final] = args;
  if (args.length !== 2 || draft === undefined || final === undefined) usage();
  diff(draft, final);
}

/** Red from seven days before the LinkedIn access expires (AK-14) and once the API version is old (P6). */
function remindCommand(args: string[]): never {
  if (args.length > 0) usage();
  const messages = remindMessages(process.env['LINKEDIN_TOKEN_EXPIRES'], new Date());
  for (const message of messages) console.error(message);
  process.exit(messages.length === 0 ? 0 : 1);
}

function checkCommand(args: string[]): void {
  try {
    check(args);
  } catch (error) {
    // Configuration errors (unreadable styleguide, wrong options, scan not runnable) are no findings.
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(2);
  }
}

function runPublish(args: string[]): void {
  publishCommand(args).catch((error: unknown) => {
    // A race on the state branch or a git error before the first post stops the whole run;
    // errors of a single post are reported by publish() with its id.
    console.error(`Lauf abgebrochen: ${error instanceof Error ? error.message : String(error)}`);
    process.exit(1);
  });
}

const COMMANDS: Record<string, (args: string[]) => void> = {
  check: checkCommand,
  diff: diffCommand,
  publish: runPublish,
  remind: remindCommand,
};

function main(): void {
  const [command, ...args] = process.argv.slice(2);
  const run = command !== undefined && Object.hasOwn(COMMANDS, command) ? COMMANDS[command] : undefined;
  if (run === undefined) usage();
  run(args);
}

main();
