// Abnahmetests für PR-06 (Vorhaben 11): Upload-Skript der Vorschau.
// Alles ohne Netz: fetch, pagesHost, confirm und deploy sind Attrappen, Builds liegen unter os.tmpdir().
//
// Manuell (nicht in diesem Test, prüft der Inhaber):
// - AK-14: Vor dem Aufheben der Sperre liegt die Freigabe von Inhaber und Kunde lokal beim Inhaber vor.
//   Soll: Ohne diese Freigabe bleiben noindex-Meta-Tag und X-Robots-Tag im Build, und die Seite bleibt hinter Access.
// - AK-17 (Review): Die Access-Anwendung deckt Domain, pages.dev-Adresse und *.<pages.dev-Adresse> mit allen Pfaden ab.
// - AK-17 (manuell, mit erfundenen Inhalten): Voraussetzung sind die Kennungen a und b mit je einer Test-Mail-Adresse.
//   1. Mit Adresse von a anmelden: Entwurf a sichtbar, Entwurf b gesperrt.
//   2. Adresse von a aus preview_emails entfernen und anwenden: Soll: a ist auch in der laufenden Sitzung gesperrt.
//   3. Einen alten Stand löschen: Soll: seine Adresse liefert keinen Inhalt mehr.
//   4. docs/dsgvo.md nennt Dienst, Ort, AVV, Grundlage der Übermittlung und Löschfrist (30 Tage).
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { afterEach, describe, expect, it, vi } from 'vitest';

import { checkBuild, upload } from '../src/upload.ts';

const PAGES = 'codeslage-vorschau-a.pages.dev';
const DOMAIN = 'vorschau-a.codeslage.de';
const DEPLOYED_HOST = `abc123.${PAGES}`;
const ACCESS_PATH = '/cdn-cgi/access/login';
const LOGIN = `https://codeslage.cloudflareaccess.com${ACCESS_PATH}/vorschau-a.codeslage.de?kid=1`;
const HTML = '<!doctype html><html><head><meta name="robots" content="noindex"><title>T</title></head></html>';
const HTML_WITHOUT_NOINDEX = '<!doctype html><html><head><title>T</title></head></html>';
const COMMENTED_NOINDEX = '<!-- <meta name="robots" content="noindex"> -->';
const HTML_COMMENTED_NOINDEX = HTML_WITHOUT_NOINDEX.replace('<title>', `${COMMENTED_NOINDEX}<title>`);
const HEADERS = '/*\n  X-Robots-Tag: noindex\n';
const HEADERS_WITHOUT_ROBOTS = '/*\n  X-Frame-Options: DENY\n';
const HEADERS_OTHER_BLOCK = `${HEADERS_WITHOUT_ROBOTS}/a/*\n  X-Robots-Tag: noindex\n`;

type Responder = (url: URL, afterDeploy: boolean) => Response | Promise<Response>;
type UploadInput = Parameters<typeof upload>[0];

interface Fetched {
  url: URL;
  redirect: string | undefined;
  afterDeploy: boolean;
}

interface DeployArgs {
  project: string;
  dir: string;
  branch: string;
}

const dirs: string[] = [];

afterEach(async () => {
  await Promise.all(dirs.splice(0).map(async (dir) => rm(dir, { recursive: true, force: true })));
});

// Legt einen gültigen Build an; null entfernt eine Standarddatei.
async function makeBuild(files: Record<string, string | null> = {}): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), 'site-preview-'));
  dirs.push(dir);
  const all: Record<string, string | null> = { 'index.html': HTML, _headers: HEADERS, ...files };
  await Promise.all(
    Object.entries(all).map(async ([name, content]) => {
      if (content === null) return;
      const file = join(dir, name);
      await mkdir(dirname(file), { recursive: true });
      await writeFile(file, content);
    }),
  );
  return dir;
}

const status = (code: number, location?: string): Response =>
  new Response(null, location === undefined ? { status: code } : { status: code, headers: { location } });

const locked: Responder = () => status(302, LOGIN);

function setup(respond: Responder = locked, accept = true, onDeploy?: (args: DeployArgs) => Promise<void>) {
  const events: string[] = [];
  const fetched: Fetched[] = [];
  let afterDeploy = false;
  const fetchMock = vi.fn(async (input: string | URL | Request, init?: RequestInit): Promise<Response> => {
    const url = new URL(input instanceof Request ? input.url : input.toString());
    const redirect = init?.redirect ?? (input instanceof Request ? input.redirect : undefined);
    fetched.push({ url, redirect, afterDeploy });
    events.push('fetch');
    return respond(url, afterDeploy);
  });
  const pagesHost = vi.fn<(project: string) => Promise<string>>(async (project) => `${project}.pages.dev`);
  const domain = vi.fn(async (project: string) => `${project.replace('codeslage-', '')}.codeslage.de`);
  const confirm = vi.fn<(text: string) => Promise<boolean>>(async () => {
    events.push('confirm');
    return accept;
  });
  const deploy = vi.fn<(args: DeployArgs) => Promise<string>>(async (args) => {
    events.push('deploy');
    afterDeploy = true;
    await onDeploy?.(args);
    return `https://abc123.${args.project}.pages.dev`;
  });
  return { events, fetched, env: { fetch: fetchMock, pagesHost, domain, confirm, deploy } };
}

const hostsOf = (fetched: Fetched[], after: boolean): string[] => [
  ...new Set(fetched.filter((f) => f.afterDeploy === after).map((f) => f.url.host)),
];

const pathsOf = (fetched: Fetched[], after: boolean): string[] =>
  fetched.filter((f) => f.afterDeploy === after).map((f) => `${f.url.host}${f.url.pathname}`);

const trimSlash = (url: string): string => url.replace(/\/$/, '');

// Simuliert ein deploy, das den Build-Ordner nach dem Upload entfernt.
const removeDir = async ({ dir }: DeployArgs): Promise<void> => rm(dir, { recursive: true, force: true });

async function expectAbortBeforeUpload(respond: Responder): Promise<void> {
  const dir = await makeBuild();
  const { env } = setup(respond);
  await expect(upload({ id: 'a', dir }, env)).rejects.toBeInstanceOf(Error);
  expect(env.confirm).not.toHaveBeenCalled();
  expect(env.deploy).not.toHaveBeenCalled();
}

// Erwartet eine Ablehnung ohne Netzaufruf, Rückfrage und Upload; gibt die Attrappen für weitere Prüfungen zurück.
async function rejectOffline(input: Omit<UploadInput, 'dir'>, files?: Record<string, string | null>) {
  const { env } = setup();
  await expect(upload({ ...input, dir: await makeBuild(files) }, env)).rejects.toBeInstanceOf(Error);
  for (const fn of [env.fetch, env.confirm, env.deploy]) expect(fn).not.toHaveBeenCalled();
  return env;
}

// Erwartet, dass upload mit einem Error abbricht, dessen Meldung den Alarm für host enthält.
async function expectAlarm(promise: Promise<unknown>, host: string): Promise<void> {
  const error = await promise.catch((caught: unknown) => caught);
  expect(error).toBeInstanceOf(Error);
  const { message } = error as Error;
  expect(message).toMatch(/^ACHTUNG/);
  expect(message).toContain(host);
  expect(message).toMatch(/sofort/);
  expect(message).toMatch(/gelöscht/);
}

describe('checkBuild', () => {
  it('AK-14 liefert für einen gültigen Build keine Probleme', async () => {
    const dir = await makeBuild({ 'blog/seite.html': HTML, 'bild.png': 'png' });
    await expect(checkBuild(dir)).resolves.toEqual([]);
  });

  it.each<[string, Record<string, string | null>, string]>([
    ['fehlende index.html', { 'index.html': null }, 'index.html'],
    ['index.html ohne noindex', { 'index.html': HTML_WITHOUT_NOINDEX }, 'index.html'],
    ['index.html mit robots index', { 'index.html': HTML.replace('noindex', 'index') }, 'index.html'],
    ['noindex nur im HTML-Kommentar', { 'index.html': HTML_COMMENTED_NOINDEX }, 'index.html'],
    ['fehlende _headers', { _headers: null }, '_headers'],
    ['_headers ohne X-Robots-Tag', { _headers: HEADERS_WITHOUT_ROBOTS }, '_headers'],
    ['X-Robots-Tag nur außerhalb von /*', { _headers: HEADERS_OTHER_BLOCK }, '_headers'],
    ['_worker.js', { '_worker.js': 'export default {}' }, '_worker.js'],
    ['Ordner functions', { 'functions/api.js': 'export {}' }, 'functions'],
  ])('AK-14 meldet %s in genau einer Zeile', async (_name, files, expected) => {
    const problems = await checkBuild(await makeBuild(files));
    expect(problems).toHaveLength(1);
    expect(problems[0]).toContain(expected);
  });

  it('AK-14 meldet eine Seite ohne noindex im Unterordner mit relativem Pfad', async () => {
    const dir = await makeBuild({ 'blog/seite.html': HTML_WITHOUT_NOINDEX });
    const problems = await checkBuild(dir);
    expect(problems).toHaveLength(1);
    expect(problems[0]).toMatch(/blog[\\/]seite\.html/);
    expect(problems.join('\n')).not.toContain(dir);
  });

  it('AK-14 nennt je Problem eine eigene Zeile', async () => {
    const dir = await makeBuild({ 'index.html': null, '_worker.js': 'export default {}' });
    await expect(checkBuild(dir)).resolves.toHaveLength(2);
  });
});

describe('upload: Eingaben und Build', () => {
  it.each([{ 'index.html': HTML_WITHOUT_NOINDEX }, { _headers: null }, { '_worker.js': '' }, { 'functions/a.js': '' }])(
    'AK-14 lädt einen ungültigen Build nicht hoch und fragt nicht nach (%o)',
    async (files) => {
      await rejectOffline({ id: 'a' }, files);
    },
  );

  it.each(['c', 'A', '', 'a ', '../a'])('AK-17 lehnt die unbekannte Kennung "%s" vor jedem Netzaufruf ab', async (id) =>
    expect((await rejectOffline({ id: id as UploadInput['id'] })).pagesHost).not.toHaveBeenCalled(),
  );

  it.each(['main', 'Creme', 'creme_1', 'creme.evil', 'creme/x', 'crème', ' creme'])(
    'AK-17 lehnt den ungültigen Stil "%s" vor jedem Netzaufruf ab',
    async (style) => expect((await rejectOffline({ id: 'a', style })).pagesHost).not.toHaveBeenCalled(),
  );
});

describe('upload: Ablauf', () => {
  it('AK-17 prüft vor dem Upload, fragt dann, lädt hoch und prüft danach', async () => {
    const dir = await makeBuild({ 'bild.png': 'png' });
    const { events, fetched, env } = setup();
    const result = await upload({ id: 'a', dir }, env);
    expect(events.join(' ')).toMatch(/^(fetch )+confirm deploy( fetch)+$/);
    expect(env.pagesHost).toHaveBeenCalledWith('codeslage-vorschau-a');
    expect(env.deploy).toHaveBeenCalledWith({ project: 'codeslage-vorschau-a', dir, branch: 'main' });
    expect(trimSlash(result.url)).toBe(`https://${DOMAIN}`);
    expect(hostsOf(fetched, false)).toEqual(expect.arrayContaining([DOMAIN, PAGES]));
    expect(hostsOf(fetched, false).filter((host) => host.endsWith(`.${PAGES}`))).toHaveLength(1);
  });

  it('AK-17 nennt in der Rückfrage Ordner und Zieladresse', async () => {
    const dir = await makeBuild();
    const { env } = setup();
    await upload({ id: 'a', dir }, env);
    const text = env.confirm.mock.calls[0]?.[0];
    expect(text).toContain(dir);
    expect(text).toContain(`https://${DOMAIN}`);
  });

  it('AK-17 prüft bei jedem Aufruf eine andere erfundene Unteradresse', async () => {
    const randomHost = async (): Promise<string[]> => {
      const { fetched, env } = setup();
      await upload({ id: 'a', dir: await makeBuild() }, env);
      return hostsOf(fetched, false).filter((host) => host.endsWith(`.${PAGES}`));
    };
    const [first, second] = [await randomHost(), await randomHost()];
    expect(first).toHaveLength(1);
    expect(second).toHaveLength(1);
    expect(first[0]).not.toBe(second[0]);
  });
});

describe('upload: Prüfung nach dem Upload', () => {
  it('AK-17 prüft nach dem Upload neue Adresse und Zieladresse für / und das Bild', async () => {
    const { fetched, env } = setup();
    await upload({ id: 'a', dir: await makeBuild({ 'bild.png': 'png' }) }, env);
    expect(pathsOf(fetched, true)).toEqual(
      expect.arrayContaining([`${DEPLOYED_HOST}/`, `${DEPLOYED_HOST}/bild.png`, `${DOMAIN}/`, `${DOMAIN}/bild.png`]),
    );
  });

  it('AK-17 prüft nach dem Upload ohne Bild im Ordner nur /', async () => {
    const { fetched, env } = setup();
    await upload({ id: 'a', dir: await makeBuild() }, env);
    expect(pathsOf(fetched, true)).toEqual(expect.arrayContaining([`${DEPLOYED_HOST}/`, `${DOMAIN}/`]));
    expect(fetched.filter((f) => f.afterDeploy).every((f) => f.url.pathname === '/')).toBe(true);
  });

  it('AK-17 ruft jede Adresse über https ohne Folgen von Umleitungen ab', async () => {
    const { fetched, env } = setup();
    await upload({ id: 'a', dir: await makeBuild({ 'bild.png': 'png' }) }, env);
    expect(fetched.length).toBeGreaterThan(0);
    expect(fetched.every((f) => f.redirect === 'manual' && f.url.protocol === 'https:')).toBe(true);
  });

  it('AK-17 prüft / und das Bild nach dem Upload, auch wenn deploy den Ordner gelöscht hat', async () => {
    const { fetched, env } = setup(locked, true, removeDir);
    await upload({ id: 'a', dir: await makeBuild({ 'bild.png': 'png' }) }, env);
    expect(pathsOf(fetched, true)).toEqual(
      expect.arrayContaining([`${DEPLOYED_HOST}/`, `${DEPLOYED_HOST}/bild.png`, `${DOMAIN}/`, `${DOMAIN}/bild.png`]),
    );
  });

  it('AK-17 meldet ACHTUNG für ein offenes Bild, auch wenn deploy den Ordner gelöscht hat', async () => {
    const isOpen = (url: URL, after: boolean): boolean => after && url.host === DOMAIN && url.pathname === '/bild.png';
    const { env } = setup((url, after) => (isOpen(url, after) ? status(200) : status(302, LOGIN)), true, removeDir);
    await expectAlarm(upload({ id: 'a', dir: await makeBuild({ 'bild.png': 'png' }) }, env), DOMAIN);
  });
});

describe('upload: Stil und Kennung', () => {
  it('AK-17 lädt mit Stil auf den Zweig des Stils und prüft dessen Adresse', async () => {
    const dir = await makeBuild({ 'bild.png': 'png' });
    const { fetched, env } = setup();
    const result = await upload({ id: 'a', dir, style: 'creme-2' }, env);
    expect(env.deploy).toHaveBeenCalledWith({ project: 'codeslage-vorschau-a', dir, branch: 'creme-2' });
    expect(trimSlash(result.url)).toBe(`https://creme-2.${PAGES}`);
    expect(env.confirm.mock.calls[0]?.[0]).toContain(`https://creme-2.${PAGES}`);
    expect(pathsOf(fetched, true)).toEqual(expect.arrayContaining([`creme-2.${PAGES}/`, `creme-2.${PAGES}/bild.png`]));
  });

  it('AK-17 nutzt für Kennung b eigenes Projekt und eigene Domain', async () => {
    const dir = await makeBuild();
    const { fetched, env } = setup();
    const result = await upload({ id: 'b', dir }, env);
    expect(env.deploy).toHaveBeenCalledWith({ project: 'codeslage-vorschau-b', dir, branch: 'main' });
    expect(hostsOf(fetched, false)).toEqual(
      expect.arrayContaining(['vorschau-b.codeslage.de', 'codeslage-vorschau-b.pages.dev']),
    );
    expect(trimSlash(result.url)).toBe('https://vorschau-b.codeslage.de');
  });

  it('AK-17 prüft bei eigenem Namen dessen Adresse vor und nach dem Upload', async () => {
    const { fetched, env } = setup();
    env.domain.mockResolvedValue('vorschau-beispiel.codeslage.de');
    const result = await upload({ id: 'b', dir: await makeBuild() }, env);
    for (const after of [false, true]) expect(hostsOf(fetched, after)).toContain('vorschau-beispiel.codeslage.de');
    expect(trimSlash(result.url)).toBe('https://vorschau-beispiel.codeslage.de');
  });
});

describe('upload: Sperre erkennen', () => {
  it.each<[number, string?]>([[301, LOGIN], [302, LOGIN], [303, LOGIN], [307, LOGIN], [308, LOGIN], [401], [403]])(
    'AK-17 wertet %i mit Ziel %s als Sperre',
    async (code, location) => {
      const { env } = setup(() => status(code, location));
      await upload({ id: 'a', dir: await makeBuild() }, env);
      expect(env.deploy).toHaveBeenCalledTimes(1);
    },
  );

  it.each<[string, Responder]>([
    ['200', () => status(200)],
    ['404', () => status(404)],
    ['500', () => status(500)],
    ['503', () => status(503)],
    ['300 auf die Anmeldung', () => status(300, LOGIN)],
    ['Umleitung ohne Ziel', () => status(302)],
    ['Umleitung auf eine fremde Adresse', () => status(302, `https://example.com${ACCESS_PATH}`)],
    ['ähnlicher Host', () => status(302, `https://codeslage.cloudflareaccess.com.example${ACCESS_PATH}`)],
    ['Host ohne Punkt davor', () => status(302, `https://evilcloudflareaccess.com${ACCESS_PATH}`)],
    ['Host hinter Anmeldedaten', () => status(302, `https://codeslage.cloudflareaccess.com@example.com${ACCESS_PATH}`)],
    ['Umleitung ohne https', () => status(302, `http://codeslage.cloudflareaccess.com${ACCESS_PATH}`)],
    ['falscher Pfad', () => status(302, 'https://codeslage.cloudflareaccess.com/andere')],
    ['Netzfehler', async () => Promise.reject(new TypeError('fetch failed'))],
  ])('AK-17 bricht vor dem Upload ab bei %s', async (_name, respond) => {
    await expectAbortBeforeUpload(respond);
  });

  it.each<[string, (url: URL) => boolean]>([
    ['Domain', (url) => url.host === DOMAIN],
    ['pages.dev-Adresse', (url) => url.host === PAGES],
    ['erfundene Unteradresse', (url) => url.host.endsWith(`.${PAGES}`)],
  ])('AK-17 bricht vor dem Upload ab, wenn nur die %s offen ist', async (_name, isOpen) => {
    await expectAbortBeforeUpload((url) => (isOpen(url) ? status(200) : status(302, LOGIN)));
  });
});

describe('upload: Rückfrage und Alarm', () => {
  it('AK-17 bricht ab und lädt nicht hoch, wenn der Inhaber ablehnt', async () => {
    const { env } = setup(locked, false);
    await expect(upload({ id: 'a', dir: await makeBuild() }, env)).rejects.toThrow('Abgebrochen');
    expect(env.deploy).not.toHaveBeenCalled();
  });

  it('AK-17 meldet ACHTUNG, wenn das Bild an der neuen Adresse offen ist', async () => {
    const { env } = setup((url) =>
      url.host === DEPLOYED_HOST && url.pathname === '/bild.png' ? status(200) : status(302, LOGIN),
    );
    await expectAlarm(upload({ id: 'a', dir: await makeBuild({ 'bild.png': 'png' }) }, env), DEPLOYED_HOST);
  });

  it('AK-17 meldet ACHTUNG, wenn die Domain nach dem Upload offen ist', async () => {
    const { env } = setup((url, after) => (after && url.host === DOMAIN ? status(200) : status(302, LOGIN)));
    await expectAlarm(upload({ id: 'a', dir: await makeBuild() }, env), DOMAIN);
  });

  it('AK-17 meldet ACHTUNG, wenn die Adresse des Stils nach dem Upload offen ist', async () => {
    const styleHost = `creme.${PAGES}`;
    const { env } = setup((url, after) => (after && url.host === styleHost ? status(200) : status(302, LOGIN)));
    await expectAlarm(upload({ id: 'a', dir: await makeBuild(), style: 'creme' }, env), styleHost);
  });
});
