// `content check`: combines the checks of T-02 to T-07 for posts and protocols in the internal repo
// and for the public archive (`--ablage`) in werkstatt. Every message names file, rule and reason.
import { readdirSync, readFileSync, statSync } from 'node:fs';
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
}

function contentErrors(path: string, post: Post, options: Context): string[] {
  const errors = messages(path, 'interview', checkInterviewInText(post));
  if (options.rules !== undefined) errors.push(...messages(path, 'stil', checkStyle(post.body, options.rules)));
  if (options.werkstatt !== undefined) {
    const sources = readSources(options.werkstatt, (post.fields['quellen'] as string[] | undefined) ?? []);
    const calculations = (post.fields['rechnungen'] as string[] | undefined) ?? [];
    errors.push(...messages(path, 'zahlen', checkNumbers(post.body, sources, calculations)));
  }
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

function publicErrors(path: string, texts: NamedText[], options: CheckOptions): string[] {
  const publicOptions = {
    requireBlocklist: options.requireBlocklist === true,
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

/** Posts (`content/posts/*.md`) and conference protocols (`konferenz.md`) in the internal repo. */
export function checkFiles(paths: string[], options: CheckOptions = {}): CheckResult {
  // A broken styleguide is no finding in a post: it throws once, and the CLI aborts with exit code 2.
  const context: Context =
    options.styleguide === undefined
      ? options
      : { ...options, rules: parseStyleRules(readFileSync(options.styleguide, 'utf8')) };
  return { errors: paths.flatMap((path) => checkFile(path, context)), notes: skippedNotes(options) };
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

function readArchiveFolder(folder: string): { names: string[]; texts: NamedText[] } {
  const names = readdirSync(folder).sort();
  const texts = names
    .filter((name) => ARCHIVE_FILES.includes(name))
    .map((name) => ({ name, content: readFileSync(join(folder, name), 'utf8') }));
  return { names, texts };
}

function archiveContentErrors(folder: string, texts: NamedText[]): string[] {
  const byName = new Map(texts.map((t) => [t.name, t.content]));
  const post = byName.get('post.md');
  const conference = byName.get('konferenz.md');
  try {
    return [
      ...(post === undefined ? [] : archivedPost(folder, post)),
      ...(conference === undefined
        ? []
        : messages(join(folder, 'konferenz.md'), 'konferenz', validateConference(conference))),
    ];
  } catch (error) {
    return [`${join(folder, 'post.md')}: datei: ${reason(error)}`];
  }
}

function checkArchiveFolder(folder: string, options: CheckOptions): string[] {
  const { names, texts } = readArchiveFolder(folder);
  return [
    ...archiveStructure(folder, names),
    ...archiveContentErrors(folder, texts),
    // One call per folder: every folder has the same file names (review T-05-2, finding 3).
    ...publicErrors(folder, texts, options),
  ];
}

/** Public archive `docs/content/posts/<datum-slug>/` in werkstatt (AK-7, AK-17). */
export function checkArchive(root: string, options: CheckOptions = {}): CheckResult {
  const entries = readdirSync(root).filter((name) => name !== ARCHIVE_README);
  const errors = entries.flatMap((name) => {
    const path = join(root, name);
    return statSync(path).isDirectory()
      ? checkArchiveFolder(path, options)
      : [`${path}: ablage: nur Ordner je Post erlaubt`];
  });
  return { errors, notes: [] };
}
