import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { loadDetails } from '@codeslage/site-kit/private';
import { buildSite } from './helpers/build-site.ts';

// Nur erfundene Angaben; Telefonnummern aus dem Bereich 030 23125 000 bis 999.
const example = {
  name: 'Sample Studio',
  kontakt: { email: 'info@example.com', telefon: '030 23125 000' },
  services: [{ title: 'Sample service', text: 'Sample text' }],
};

const real = {
  name: 'Lantern Harbor Studio',
  kontakt: { email: 'lantern@example.com', telefon: '030 23125 417' },
  services: [
    { title: 'Harbor lights', text: 'Warm lights for the harbor' },
    { title: 'Lantern repair', text: 'Old lanterns restored' },
    { title: 'Night walks', text: 'Guided walks after dark' },
  ],
};

// Teile von Werten, die nie in einer Fehlermeldung stehen dürfen
const forbiddenInMessages = ['Lantern', 'lantern@', 'Sample', 'info@', '23125', 'Harbor'];

const theme = {
  colors: {
    background: '#ffffff',
    surface: '#f4f4f5',
    text: '#18181b',
    textMuted: '#52525b',
    accent: '#1d4ed8',
    onAccent: '#ffffff',
    border: '#d4d4d8',
  },
  fonts: { heading: 'Georgia, serif', body: 'system-ui, sans-serif' },
  spacing: { section: '4rem', gap: '1rem' },
  radius: '0.5rem',
};

const pageFiles = {
  'src/pages/index.astro':
    '---\n---\n<html lang="en"><head><title>Test</title></head><body><h1>private build marker</h1></body></html>\n',
  'public/bilder/portrait.jpg': 'sample portrait',
  'public/bilder/logo.svg': '<svg xmlns="http://www.w3.org/2000/svg"></svg>',
};

const tempDirs: string[] = [];

afterEach(async () => {
  vi.unstubAllEnvs();
  await Promise.all(tempDirs.splice(0).map((dir) => rm(dir, { recursive: true, force: true })));
});

async function makeTempDir(): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), 'site-kit-private-'));
  tempDirs.push(dir);
  return dir;
}

async function writeJson(file: string, data: unknown): Promise<void> {
  await writeFile(file, JSON.stringify(data, null, 2));
}

async function makePrivateDirIn(parent: string, details: unknown): Promise<string> {
  const dir = join(parent, 'private');
  await mkdir(dir);
  await writeJson(join(dir, 'angaben.json'), details);
  return dir;
}

async function makePrivateDir(details: unknown = real): Promise<string> {
  return makePrivateDirIn(await makeTempDir(), details);
}

// Liefert den Pfad relativ zum Arbeitsverzeichnis, wie loadDetails ihn erwartet
async function makeExampleFile(data: unknown = example): Promise<string> {
  const file = join(await makeTempDir(), 'angaben.beispiel.json');
  await writeJson(file, data);
  return relative(process.cwd(), file);
}

async function makePrivateDirInRepo(): Promise<string> {
  const repo = await makeTempDir();
  execFileSync('git', ['init', '-q', repo], {
    env: { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1' },
  });
  return makePrivateDirIn(repo, real);
}

async function makeLinkToRepoDir(): Promise<string> {
  const target = await makePrivateDirInRepo();
  const link = join(await makeTempDir(), 'private-link');
  await symlink(target, link);
  return link;
}

// Fängt synchrone und asynchrone Fehler gleich ab, weil der Vertrag das offen lässt
async function errorOf(file: string): Promise<Error> {
  try {
    await loadDetails(file);
  } catch (error) {
    if (error instanceof Error) return error;
    throw error;
  }
  throw new Error('loadDetails hat keinen Fehler geworfen');
}

function expectNoValues(message: string): void {
  for (const value of forbiddenInMessages) expect(message).not.toContain(value);
}

describe('AK-18 loadDetails: Angaben lesen', () => {
  it('AK-18 liefert ohne SITE_PRIVATE_DIR die Beispielangaben', async () => {
    vi.stubEnv('SITE_PRIVATE_DIR', undefined);
    vi.stubEnv('CI', '');
    expect(await loadDetails(await makeExampleFile())).toEqual(example);
  });

  it('AK-18 liefert mit SITE_PRIVATE_DIR den Inhalt von angaben.json, Listen in beliebiger Länge', async () => {
    vi.stubEnv('SITE_PRIVATE_DIR', await makePrivateDir());
    vi.stubEnv('CI', '');
    expect(await loadDetails(await makeExampleFile())).toEqual(real);
  });
});

describe('AK-18 loadDetails: abweichende Angaben', () => {
  it('AK-18 meldet fehlende und unbekannte Angaben je Zeile ohne Werte', async () => {
    const details = { ...real, kontakt: { email: real.kontakt.email, fax: '030 23125 418' } };
    vi.stubEnv('SITE_PRIVATE_DIR', await makePrivateDir(details));
    vi.stubEnv('CI', '');
    const error = await errorOf(await makeExampleFile());
    const lines = error.message.split(/\r?\n/);
    expect(lines).toContain('site-kit: angaben.json: kontakt.telefon: fehlt');
    expect(lines).toContain('site-kit: angaben.json: kontakt: unbekannte Angabe');
    expect(error.message).not.toContain('fax');
    expectNoValues(error.message);
  });

  it('AK-18 prüft jeden Listeneintrag gegen den ersten Beispieleintrag', async () => {
    const services = [
      { title: 'Harbor lights', text: 'Warm lights for the harbor' },
      { title: 'Lantern repair' },
      { title: 'Night walks', text: 'Guided walks after dark', price: 'Harbor price' },
    ];
    vi.stubEnv('SITE_PRIVATE_DIR', await makePrivateDir({ ...real, services }));
    vi.stubEnv('CI', '');
    const error = await errorOf(await makeExampleFile());
    // Für „fehlt“ legt der Vertrag die Schreibweise des Listenindex nicht fest
    expect(error.message).toMatch(/^site-kit: angaben\.json: services\S*\.text: fehlt$/m);
    const lines = error.message.split(/\r?\n/);
    expect(lines).toContain('site-kit: angaben.json: services.2: unbekannte Angabe');
    expect(error.message).not.toContain('price');
    expectNoValues(error.message);
  });
});

describe('AK-18 loadDetails: Namen geerbter Eigenschaften', () => {
  it('AK-18 meldet Angaben mit Namen geerbter Eigenschaften als fehlt bzw. unbekannt', async () => {
    vi.stubEnv('SITE_PRIVATE_DIR', await makePrivateDir({ ...real, constructor: 'Lantern note' }));
    vi.stubEnv('CI', '');
    const error = await errorOf(await makeExampleFile({ ...example, toString: 'Sample tagline' }));
    const lines = error.message.split(/\r?\n/);
    expect(lines).toContain('site-kit: angaben.json: toString: fehlt');
    expect(lines).toContain('site-kit: angaben.json: unbekannte Angabe');
    expect(error.message).not.toContain('constructor');
    expectNoValues(error.message);
  });
});

// Privater Ordner mit beliebigem Inhalt in angaben.json; ohne Inhalt fehlt die Datei
async function makeRawPrivateDir(content?: string): Promise<string> {
  const dir = join(await makeTempDir(), 'private');
  await mkdir(dir);
  if (content !== undefined) await writeFile(join(dir, 'angaben.json'), content);
  return dir;
}

describe('AK-18 loadDetails: unlesbare angaben.json', () => {
  it('AK-18 wirft bei ungültigem JSON ohne Teile des Inhalts', async () => {
    vi.stubEnv('SITE_PRIVATE_DIR', await makeRawPrivateDir('{ "name": Lantern Harbor Studio }'));
    vi.stubEnv('CI', '');
    const error = await errorOf(await makeExampleFile());
    expect(error.message.startsWith('site-kit: angaben.json: '), error.message).toBe(true);
    expect(error.message).not.toContain('"name"');
    expect(error.message).not.toContain('Studio');
    expectNoValues(error.message);
  });

  it('AK-18 wirft, wenn angaben.json fehlt', async () => {
    vi.stubEnv('SITE_PRIVATE_DIR', await makeRawPrivateDir());
    vi.stubEnv('CI', '');
    const error = await errorOf(await makeExampleFile());
    expect(error.message.startsWith('site-kit: angaben.json: '), error.message).toBe(true);
  });
});

describe('AK-18 loadDetails: ungültiger privater Ordner', () => {
  it('AK-18 wirft in der CI', async () => {
    vi.stubEnv('SITE_PRIVATE_DIR', await makePrivateDir());
    vi.stubEnv('CI', 'true');
    await errorOf(await makeExampleFile());
  });

  it('AK-18 wirft, wenn der private Ordner fehlt', async () => {
    vi.stubEnv('SITE_PRIVATE_DIR', join(await makeTempDir(), 'missing'));
    vi.stubEnv('CI', '');
    await errorOf(await makeExampleFile());
  });

  it('AK-18 wirft, wenn der private Ordner in einem Git-Repo liegt', async () => {
    vi.stubEnv('SITE_PRIVATE_DIR', await makePrivateDirInRepo());
    vi.stubEnv('CI', '');
    await errorOf(await makeExampleFile());
  });

  it('AK-18 wirft, wenn der private Ordner über einen Verweis in einem Git-Repo liegt', async () => {
    vi.stubEnv('SITE_PRIVATE_DIR', await makeLinkToRepoDir());
    vi.stubEnv('CI', '');
    await errorOf(await makeExampleFile());
  });
});

async function expectFailedBuild(privateDir: string, ci = ''): Promise<void> {
  const result = await buildSite({
    options: { theme },
    files: pageFiles,
    env: { SITE_PRIVATE_DIR: privateDir, CI: ci },
  });
  try {
    expect(result.ok, result.output).toBe(false);
    expect(existsSync(join(privateDir, 'build'))).toBe(false);
  } finally {
    await result.cleanup();
  }
}

describe('AK-18 siteKit() mit SITE_PRIVATE_DIR', { timeout: 60_000 }, () => {
  it('AK-18 baut nur nach <privater Ordner>/build/ und legt bilder/ über die Beispielbilder', async () => {
    const dir = await makePrivateDir();
    await mkdir(join(dir, 'bilder'));
    await writeFile(join(dir, 'bilder', 'portrait.jpg'), 'real portrait');
    await writeFile(join(dir, 'bilder', 'team.jpg'), 'real team');
    const result = await buildSite({ options: { theme }, files: pageFiles, env: { SITE_PRIVATE_DIR: dir, CI: '' } });
    try {
      expect(result.ok, result.output).toBe(true);
      const out = join(dir, 'build');
      expect(await readFile(join(out, 'index.html'), 'utf8')).toContain('private build marker');
      expect(await readFile(join(out, 'bilder', 'portrait.jpg'), 'utf8')).toBe('real portrait');
      expect(await readFile(join(out, 'bilder', 'team.jpg'), 'utf8')).toBe('real team');
      expect(await readFile(join(out, 'bilder', 'logo.svg'), 'utf8')).toBe(pageFiles['public/bilder/logo.svg']);
    } finally {
      await result.cleanup();
    }
  });

  it('AK-18 bricht den Build in der CI ab', async () => {
    await expectFailedBuild(await makePrivateDir(), 'true');
  });

  it('AK-18 bricht den Build ab, wenn der private Ordner fehlt', async () => {
    await expectFailedBuild(join(await makeTempDir(), 'missing'));
  });

  it('AK-18 bricht den Build ab, wenn der private Ordner in einem Git-Repo liegt', async () => {
    await expectFailedBuild(await makePrivateDirInRepo());
  });

  it('AK-18 bricht den Build ab, wenn der private Ordner über einen Verweis in einem Git-Repo liegt', async () => {
    await expectFailedBuild(await makeLinkToRepoDir());
  });
});

// Seite, die loadDetails mit dem absoluten Pfad der Beispieldatei aufruft und den Namen zeigt
async function buildDetailsPage(env: Record<string, string>) {
  const file = join(await makeTempDir(), 'angaben.beispiel.json');
  await writeJson(file, example);
  const page = [
    '---',
    "import { loadDetails } from '@codeslage/site-kit/private';",
    `const details = await loadDetails(${JSON.stringify(file)});`,
    '---',
    '<html lang="en"><head><title>Test</title></head><body><h1>{details.name}</h1></body></html>',
    '',
  ].join('\n');
  return buildSite({ options: { theme }, files: { ...pageFiles, 'src/pages/index.astro': page }, env });
}

describe('AK-18 loadDetails im echten Build', { timeout: 60_000 }, () => {
  it('AK-18 zeigt mit SITE_PRIVATE_DIR den echten Wert nur in <privater Ordner>/build/', async () => {
    const dir = await makePrivateDir();
    const result = await buildDetailsPage({ SITE_PRIVATE_DIR: dir, CI: '' });
    try {
      expect(result.ok, result.output).toBe(true);
      const html = await readFile(join(dir, 'build', 'index.html'), 'utf8');
      expect(html).toContain('Lantern Harbor Studio');
      expect(html).not.toContain('Sample Studio');
      expect(await result.built('index.html')).toBeUndefined();
    } finally {
      await result.cleanup();
    }
  });

  it('AK-18 zeigt ohne SITE_PRIVATE_DIR den Beispielwert', async () => {
    vi.stubEnv('SITE_PRIVATE_DIR', undefined);
    const result = await buildDetailsPage({ CI: '' });
    try {
      expect(result.ok, result.output).toBe(true);
      expect(await result.built('index.html')).toContain('Sample Studio');
    } finally {
      await result.cleanup();
    }
  });
});
