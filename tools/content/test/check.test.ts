import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { checkArchive, checkFiles } from '../src/check.ts';
import { validPost, withField } from './fixtures.ts';

const root = mkdtempSync(join(tmpdir(), 'content-check-'));
afterAll(() => rmSync(root, { recursive: true, force: true }));
const ENV = { ...process.env, PUBLIC_BLOCKLIST: ['sperr', 'begriff', 'check'].join('-') };
const EMAIL = `${['max', 'mustermann'].join('.')}@${['beispiel', 'firma'].join('-')}.de`;
const NOW = new Date('2026-12-08T10:00:00+01:00');

/** A post whose text contains its interview statement and is otherwise valid. */
const goodPost = validPost.replace('Text des Posts', 'Ehrlich: Ich hätte mit drei Wochen gerechnet.');

let counter = 0;
function folder(files: Record<string, string>): string {
  counter += 1;
  const dir = join(root, `f${String(counter)}`);
  mkdirSync(dir, { recursive: true });
  for (const [name, content] of Object.entries(files)) writeFileSync(join(dir, name), content);
  return dir;
}

describe('content check für Posts im internen Repo (AK-2, AK-6, AK-7, AK-19)', () => {
  it('ist grün für einen gültigen Post und nennt, was nicht geprüft wurde', () => {
    const dir = folder({ 'post.md': goodPost });
    expect(checkFiles([join(dir, 'post.md')], { env: ENV, now: NOW })).toEqual({
      errors: [],
      notes: ['Styleguide-Regeln nicht geprüft (--styleguide fehlt)', 'Zahlen nicht geprüft (--werkstatt fehlt)'],
    });
  });

  it('meldet Datei, Regel und Grund', () => {
    const dir = folder({ 'a.md': withField(goodPost, 'kanal', 'kanal: instagram'), 'b.md': validPost });
    const { errors } = checkFiles([join(dir, 'a.md'), join(dir, 'b.md')], { env: ENV, now: NOW });
    expect(errors).toContain(`${join(dir, 'a.md')}: schema: kanal: unbekannter Kanal „instagram“`);
    expect(errors).toContain(
      `${join(dir, 'b.md')}: interview: interview: „Ich hätte mit drei Wochen gerechnet.“ steht nicht im Post`,
    );
  });

  it('meldet einen zweiten Post am selben Tag im selben Ordner', () => {
    const other = withField(goodPost, 'id', 'id: 2026-12-09-anderer-post');
    const dir = folder({ 'a.md': goodPost, 'b.md': other });
    expect(checkFiles([join(dir, 'b.md')], { env: ENV, now: NOW }).errors).toEqual([
      `${join(dir, 'b.md')}: rhythmus: Am 2026-12-09 ist schon ein Post: 2026-12-09-zahl-der-woche`,
    ]);
  });
});

describe('content check für Stil, Zahlen und Protokolle (AK-2, AK-5, AK-6, AK-7)', () => {
  it('prüft Styleguide-Regeln und Öffentlich-Prüfung', () => {
    const guide = folder({
      'styleguide.md':
        '# Styleguide\n\n```json\n{"minZeichen":1,"maxZeichen":30,"sprache":"de","maxHashtags":0,"maxEmojis":0,"verboten":["Gamechanger"],"anlassKriterien":["Zahl"]}\n```\n',
    });
    const dir = folder({ 'post.md': goodPost.replace('Ehrlich:', `Schreib an ${EMAIL}:`) });
    const { errors, notes } = checkFiles([join(dir, 'post.md')], {
      env: ENV,
      now: NOW,
      styleguide: join(guide, 'styleguide.md'),
    });
    expect(errors).toContainEqual(expect.stringMatching(new RegExp(`^${join(dir, 'post.md')}: stil: `)));
    expect(errors).toContainEqual(`${join(dir, 'post.md')}: oeffentlich: post.md:15: E-Mail-Adresse`);
    expect(notes).toEqual(['Zahlen nicht geprüft (--werkstatt fehlt)']);
  });

  it('prüft Zahlen gegen die Quellen im werkstatt-Checkout', () => {
    const repo = folder({ 'retro.md': 'Ist: 12 Tage statt 3 Wochen.\n' });
    const git = (...args: string[]): string => execFileSync('git', ['-C', repo, ...args], { encoding: 'utf8' }).trim();
    git('init', '-q');
    git('add', '.');
    git('-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-qm', 'x');
    const post = goodPost
      .replace('werkstatt@0123abc:specs/06-webseite/retro.md', `werkstatt@${git('rev-parse', 'HEAD')}:retro.md`)
      .replace("rechnungen:\n  - '12,0 h von 35,75 h = 34 %'\n", '')
      .replace('Ehrlich:', 'Es wurden 12 Tage, nicht 13:');
    const dir = folder({ 'post.md': post });
    expect(checkFiles([join(dir, 'post.md')], { env: ENV, now: NOW, werkstatt: repo }).errors).toEqual([
      `${join(dir, 'post.md')}: zahlen: Zahl ohne Beleg: 13`,
    ]);
  });

  it('prüft Konferenz-Protokolle und meldet unlesbare Dateien', () => {
    const dir = folder({ 'konferenz.md': '# Redaktionskonferenz\n' });
    const { errors } = checkFiles([join(dir, 'konferenz.md'), join(dir, 'fehlt.md')], { env: ENV });
    expect(errors).toContain(`${join(dir, 'konferenz.md')}: konferenz: Abschnitt fehlt: Runde 1`);
    expect(errors).toContainEqual(expect.stringMatching(new RegExp(`^${join(dir, 'fehlt.md')}: datei: ENOENT`)));
  });
});

const CONFERENCE = [
  '# Redaktionskonferenz',
  '',
  '## Runde 1',
  '',
  'Unabhängig: ja',
  '',
  '### Party-Pooper',
  '',
  'Urteil: ok',
  'Begründung: neu.',
  '',
  '### Prüfer',
  '',
  'Urteil: ok',
  'Begründung: belegt.',
  '',
  '## Ergebnis',
  '',
  'Ergebnis: entwurf',
  'Begründung: bereit.',
].join('\n');

const published = withField(goodPost, 'status', 'status: veroeffentlicht');

function archive(files: Record<string, string>): string {
  const base = folder({});
  const dir = join(base, '2026-12-09-zahl-der-woche');
  mkdirSync(dir);
  for (const [name, content] of Object.entries(files)) writeFileSync(join(dir, name), content);
  return base;
}

const complete = {
  'post.md': published,
  'entwurf.md': 'Entwurf des Posts.\n',
  'konferenz.md': CONFERENCE,
  'unterschied.md': 'Abweichung: 10 %\n',
};

describe('content check --ablage für docs/content/posts (AK-7, AK-17)', () => {
  it('ist grün für eine vollständige Ablage und übergeht die README', () => {
    const base = archive(complete);
    writeFileSync(join(base, 'README.md'), '# Ablage\n');
    expect(checkArchive(base, { env: ENV })).toEqual({
      errors: [],
      notes: ['Interview-Leck nicht geprüft (Antworten sind intern; das prüft content archive vor dem Ablegen)'],
    });
  });

  it('verlangt alle Dateien und lehnt fremde ab, etwa den Styleguide', () => {
    const withoutDiff = Object.fromEntries(Object.entries(complete).filter(([name]) => name !== 'unterschied.md'));
    const base = archive({ ...withoutDiff, 'styleguide.md': '# intern' });
    const dir = join(base, '2026-12-09-zahl-der-woche');
    expect(checkArchive(base, { env: ENV }).errors).toEqual([
      `${dir}: ablage: Datei fehlt: unterschied.md`,
      `${dir}: ablage: unbekannte Datei: styleguide.md`,
    ]);
  });

  it('legt erst nach dem Post ab und nur im Ordner mit der ID', () => {
    const base = archive({
      ...complete,
      'post.md': goodPost.replace('id: 2026-12-09-zahl-der-woche', 'id: 2026-12-09-anders'),
    });
    const post = join(base, '2026-12-09-zahl-der-woche', 'post.md');
    expect(checkArchive(base, { env: ENV }).errors).toEqual([
      `${post}: ablage: Ordner heißt nicht wie die ID des Posts`,
      `${post}: ablage: abgelegt wird erst nach dem Post`,
    ]);
  });

  it('prüft Protokoll und Öffentlich-Prüfung je Ordner', () => {
    const base = archive({ ...complete, 'konferenz.md': '# leer', 'entwurf.md': `Kontakt: ${EMAIL}` });
    const dir = join(base, '2026-12-09-zahl-der-woche');
    const { errors } = checkArchive(base, { env: ENV });
    expect(errors).toContain(`${join(dir, 'konferenz.md')}: konferenz: Abschnitt fehlt: Runde 1`);
    expect(errors).toContain(`${dir}: oeffentlich: entwurf.md:1: E-Mail-Adresse`);
  });

  it('lehnt lose Dateien neben den Ordnern ab', () => {
    const base = archive(complete);
    writeFileSync(join(base, 'notiz.md'), 'x');
    expect(checkArchive(base, { env: ENV }).errors).toEqual([
      `${join(base, 'notiz.md')}: ablage: nur Ordner je Post erlaubt`,
    ]);
  });
});

describe('content check übergeht nichts still (Review T-09)', () => {
  it('prüft das Protokoll der Ablage auch bei kaputtem post.md', () => {
    const base = archive({ ...complete, 'post.md': 'ohne Kopf', 'konferenz.md': '# leer' });
    const dir = join(base, '2026-12-09-zahl-der-woche');
    const { errors } = checkArchive(base, { env: ENV });
    expect(errors).toContainEqual(
      expect.stringMatching(new RegExp(`^${join(dir, 'post.md')}: datei: Frontmatter fehlt`)),
    );
    expect(errors).toContain(`${join(dir, 'konferenz.md')}: konferenz: Abschnitt fehlt: Runde 1`);
  });

  it('meldet einen Ordner statt einer Ablage-Datei als Befund', () => {
    const base = archive({ 'entwurf.md': 'x', 'konferenz.md': CONFERENCE, 'unterschied.md': 'x' });
    mkdirSync(join(base, '2026-12-09-zahl-der-woche', 'post.md'));
    expect(checkArchive(base, { env: ENV }).errors).toContain(
      `${join(base, '2026-12-09-zahl-der-woche')}: ablage: keine Datei: post.md`,
    );
  });

  it('meldet einen Symlink an Stelle einer Ablage-Datei als Befund', () => {
    const base = archive({ 'entwurf.md': 'x', 'konferenz.md': CONFERENCE, 'unterschied.md': 'x' });
    symlinkSync('/nirgends', join(base, '2026-12-09-zahl-der-woche', 'post.md'));
    expect(checkArchive(base, { env: ENV }).errors).toContain(
      `${join(base, '2026-12-09-zahl-der-woche')}: ablage: keine Datei: post.md`,
    );
  });

  it('bricht ab, wenn --werkstatt kein Git-Checkout ist', () => {
    const dir = folder({ 'post.md': goodPost });
    expect(() =>
      checkFiles([join(dir, 'post.md')], { env: ENV, now: NOW, werkstatt: join(root, 'gibt-es-nicht') }),
    ).toThrow(/^--werkstatt: kein Git-Checkout: /);
  });

  it('behält die übrigen Befunde, wenn eine Quelle nicht lesbar ist', () => {
    const repo = folder({ 'x.md': 'x' });
    execFileSync('git', ['-C', repo, 'init', '-q']);
    const post = goodPost.replace('Ich hätte mit drei Wochen gerechnet.', 'Anders.');
    const dir = folder({ 'post.md': post });
    const { errors } = checkFiles([join(dir, 'post.md')], { env: ENV, now: NOW, werkstatt: repo });
    expect(errors).toContainEqual(expect.stringMatching(/: interview: /));
    expect(errors).toContainEqual(
      expect.stringMatching(/: zahlen: Quelle nicht lesbar: werkstatt@0123abc:specs\/06-webseite\/retro\.md \(.+\)$/),
    );
  });

  it('nennt eine fehlende Sperrliste als Hinweis', () => {
    const dir = folder({ 'post.md': goodPost });
    const { notes } = checkFiles([join(dir, 'post.md')], { env: { ...ENV, PUBLIC_BLOCKLIST: '' }, now: NOW });
    expect(notes).toContain('Öffentlich-Prüfung ohne Sperrliste (PUBLIC_BLOCKLIST bzw. .sperrliste fehlt)');
  });
});
