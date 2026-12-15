// `content check`: combines the checks of T-02 to T-07 for posts and protocols in the internal repo
// and for the public archive (`--ablage`) in werkstatt. Every message names file, rule and reason.
import { execFileSync } from 'node:child_process';
import { lstatSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { validateConference } from './conference.ts';
import { checkNumbers, readSources } from './numbers.ts';
import { parsePost, type Post } from './post.ts';
import { checkPublic, type NamedText } from './public.ts';
import { checkOnePerDay, type PlannedPost } from './schedule.ts';
import { checkInterviewInText, validatePost } from './schema.ts';
import { checkStyle, parseStyleRules, type StyleRules } from './style.ts';

export interface CheckOptions {
  /** `styleguide.md` of the internal repo; without it the style rules are not checked. */
  styleguide?: string;
  /** werkstatt checkout for `quellen`; without it numbers are not checked. */
  werkstatt?: string;
  requireBlocklist?: boolean;
  env?: NodeJS.ProcessEnv;
  now?: Date;
}

export interface CheckResult {
  errors: string[];
  /** Checks that did not run, so that a green result is not mistaken for a complete one. */
  notes: string[];
}

/** Files of one archive folder (AK-17); `content archive` (T-26) writes exactly these. */
const ARCHIVE_FILES = ['post.md', 'entwurf.md', 'konferenz.md', 'unterschied.md'];
const ARCHIVE_README = 'README.md';

function messages(path: string, rule: string, errors: string[]): string[] {
  return errors.map((error) => `${path}: ${rule}: ${error}`);
}

function reason(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function text(field: unknown): string | undefined {
  return typeof field === 'string' ? field : undefined;
}

function planned(post: Post): PlannedPost {
  const published = post.fields['veroeffentlicht'];
  const publishedAt = typeof published === 'object' && !Array.isArray(published) ? published['am'] : undefined;
  const publishAt = text(post.fields['publish_at']);
  return {
    id: text(post.fields['id']) ?? '',
    status: text(post.fields['status']) ?? '',
    ...(publishAt === undefined ? {} : { publishAt }),
    ...(publishedAt === undefined ? {} : { publishedAt }),
  };
}

/** Other posts in the same folder, for the one-post-per-day rule (AK-19). */
function siblings(path: string): PlannedPost[] {
  return readdirSync(dirname(path))
    .filter((name) => name.endsWith('.md') && name !== basename(path))
    .flatMap((name) => {
      try {
        return [planned(parsePost(readFileSync(join(dirname(path), name), 'utf8')))];
      } catch {
        // An unreadable sibling is reported when it is checked itself; here it simply occupies no day.
        return [];
      }
    });
}

interface Context extends CheckOptions {
  rules?: StyleRules;
  /** Collected notes (a Set: the same note may come from every file). */
  notes: Set<string>;
}

const NO_BLOCKLIST = 'Öffentlich-Prüfung ohne Sperrliste (PUBLIC_BLOCKLIST bzw. .sperrliste fehlt)';
const NO_LEAK_CHECK = 'Interview-Leck nicht geprüft (Antworten sind intern; das prüft content archive vor dem Ablegen)';

function firstLine(error: unknown): string {
  const cause = error instanceof Error && error.cause instanceof Error ? error.cause.message : reason(error);
  return cause.split('\n').find((line) => line.trim() !== '' && !line.startsWith('Command failed')) ?? cause;
}

function numberErrors(path: string, post: Post, werkstatt: string): string[] {
  let sources: string[];
  try {
    sources = readSources(werkstatt, (post.fields['quellen'] as string[] | undefined) ?? []);
  } catch (error) {
    // The other findings of this post stay; only the number check cannot run.
    return messages(path, 'zahlen', [`${reason(error)} (${firstLine(error).trim()})`]);
  }
  const calculations = (post.fields['rechnungen'] as string[] | undefined) ?? [];
  return messages(path, 'zahlen', checkNumbers(post.body, sources, calculations));
}

function contentErrors(path: string, post: Post, options: Context): string[] {
  const errors = messages(path, 'interview', checkInterviewInText(post));
  if (options.rules !== undefined) errors.push(...messages(path, 'stil', checkStyle(post.body, options.rules)));
  if (options.werkstatt !== undefined) errors.push(...numberErrors(path, post, options.werkstatt));
  return errors;
}

function checkPost(path: string, content: string, options: Context): string[] {
  const post = parsePost(content);
  const schema = validatePost(post.fields);
  // Later checks rely on valid fields; with schema errors they would only add noise.
  if (schema.length > 0) return messages(path, 'schema', schema);
  return [
    ...contentErrors(path, post, options),
    ...messages(path, 'rhythmus', checkOnePerDay(planned(post), siblings(path), options.now ?? new Date())),
  ];
}

function publicErrors(path: string, texts: NamedText[], options: Context): string[] {
  const publicOptions = {
    requireBlocklist: options.requireBlocklist === true,
    onWarning: () => options.notes.add(NO_BLOCKLIST),
    ...(options.env === undefined ? {} : { env: options.env }),
  };
  return messages(path, 'oeffentlich', checkPublic(texts, publicOptions));
}

function ownErrors(path: string, content: string, options: Context): string[] {
  try {
    return basename(path) === 'konferenz.md'
      ? messages(path, 'konferenz', validateConference(content))
      : checkPost(path, content, options);
  } catch (error) {
    return [`${path}: datei: ${reason(error)}`];
  }
}

function checkFile(path: string, options: Context): string[] {
  let content: string;
  try {
    content = readFileSync(path, 'utf8');
  } catch (error) {
    return [`${path}: datei: ${reason(error)}`];
  }
  // Outside the try blocks: if the scan itself cannot run, that aborts the whole check (exit code 2).
  return [...ownErrors(path, content, options), ...publicErrors(path, [{ name: basename(path), content }], options)];
}

function skippedNotes(options: CheckOptions): string[] {
  const notes: string[] = [];
  if (options.styleguide === undefined) notes.push('Styleguide-Regeln nicht geprüft (--styleguide fehlt)');
  if (options.werkstatt === undefined) notes.push('Zahlen nicht geprüft (--werkstatt fehlt)');
  return notes;
}

/** `--werkstatt` must be a git checkout; otherwise every source would fail as if the post were wrong. */
function assertCheckout(werkstatt: string): void {
  try {
    execFileSync('git', ['-C', werkstatt, 'rev-parse', '--git-dir'], { stdio: 'ignore' });
  } catch {
    throw new Error(`--werkstatt: kein Git-Checkout: ${werkstatt}`);
  }
}

/**
 * Posts (`content/posts/*.md`) and conference protocols (`konferenz.md`) in the internal repo.
 * Exit codes of the CLI: a missing or broken file is a finding (1), wrong options are no finding (2).
 */
export function checkFiles(paths: string[], options: CheckOptions = {}): CheckResult {
  // A broken styleguide or checkout is no finding in a post: it throws once, and the CLI aborts with exit code 2.
  if (options.werkstatt !== undefined) assertCheckout(options.werkstatt);
  const context: Context = { ...options, notes: new Set(skippedNotes(options)) };
  if (options.styleguide !== undefined) context.rules = parseStyleRules(readFileSync(options.styleguide, 'utf8'));
  const errors = paths.flatMap((path) => checkFile(path, context));
  return { errors, notes: [...context.notes] };
}

function archiveStructure(folder: string, names: string[]): string[] {
  const errors = ARCHIVE_FILES.filter((name) => !names.includes(name)).map((name) => `Datei fehlt: ${name}`);
  // Only known files: the styleguide, interview or anything else internal never belongs here (AK-17).
  for (const name of names.filter((n) => !ARCHIVE_FILES.includes(n))) errors.push(`unbekannte Datei: ${name}`);
  return messages(folder, 'ablage', errors);
}

function archivedPost(folder: string, content: string): string[] {
  const post = parsePost(content);
  const errors = validatePost(post.fields).map((error) => `schema: ${error}`);
  errors.push(...checkInterviewInText(post).map((error) => `interview: ${error}`));
  if (post.fields['id'] !== basename(folder)) errors.push(`ablage: Ordner heißt nicht wie die ID des Posts`);
  if (post.fields['status'] !== 'veroeffentlicht') errors.push('ablage: abgelegt wird erst nach dem Post');
  return errors.map((error) => `${join(folder, 'post.md')}: ${error}`);
}

function readArchiveFolder(folder: string): { names: string[]; texts: NamedText[]; errors: string[] } {
  const names = readdirSync(folder).sort();
  const known = names.filter((name) => ARCHIVE_FILES.includes(name));
  // lstat: a symlink (even a dangling one) is never a regular archive file and is reported, not followed.
  const files = known.filter((name) => lstatSync(join(folder, name)).isFile());
  const errors = known.filter((name) => !files.includes(name)).map((name) => `keine Datei: ${name}`);
  const texts = files.map((name) => ({ name, content: readFileSync(join(folder, name), 'utf8') }));
  return { names, texts, errors: messages(folder, 'ablage', errors) };
}

function archivedPostErrors(folder: string, content: string): string[] {
  try {
    return archivedPost(folder, content);
  } catch (error) {
    return [`${join(folder, 'post.md')}: datei: ${reason(error)}`];
  }
}

function archiveContentErrors(folder: string, texts: NamedText[]): string[] {
  const byName = new Map(texts.map((t) => [t.name, t.content]));
  const post = byName.get('post.md');
  const conference = byName.get('konferenz.md');
  // Post and protocol are checked independently, so that a broken post hides nothing in the protocol.
  return [
    ...(post === undefined ? [] : archivedPostErrors(folder, post)),
    ...(conference === undefined
      ? []
      : messages(join(folder, 'konferenz.md'), 'konferenz', validateConference(conference))),
  ];
}

function checkArchiveFolder(folder: string, context: Context): string[] {
  const { names, texts, errors } = readArchiveFolder(folder);
  return [
    ...archiveStructure(folder, names),
    ...errors,
    ...archiveContentErrors(folder, texts),
    // One call per folder: every folder has the same file names (review T-05-2, finding 3).
    ...publicErrors(folder, texts, context),
  ];
}

/** Public archive `docs/content/posts/<datum-slug>/` in werkstatt (AK-7, AK-17). */
export function checkArchive(root: string, options: CheckOptions = {}): CheckResult {
  // A missing root is a wrong option (exit code 2), unlike a missing file inside a post folder.
  const entries = readdirSync(root).filter((name) => name !== ARCHIVE_README);
  const context: Context = { ...options, notes: new Set([NO_LEAK_CHECK]) };
  const errors = entries.flatMap((name) => {
    const path = join(root, name);
    return statSync(path).isDirectory()
      ? checkArchiveFolder(path, context)
      : [`${path}: ablage: nur Ordner je Post erlaubt`];
  });
  return { errors, notes: [...context.notes] };
}
