import { execFileSync, spawnSync } from 'node:child_process';
import { mkdir, mkdtemp, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

const SCRIPT = fileURLToPath(new URL('../src/private/check-push.js', import.meta.url));
const ZERO = '0'.repeat(40);

// Nur erfundene Angaben; Telefonnummern aus dem Bereich 030 23125 000 bis 999.
const example = {
  name: 'Sample Studio',
  slug: 'sample-studio',
  kontakt: { email: 'info@example.com', telefon: '030 23125 000', plz: '12043', city: 'Berlin', floor: 'A1' },
};

// city steht an derselben Stelle wie im Beispiel, floor ist kürzer als 4 Zeichen
const real = {
  name: 'Lantern Harbor Studio',
  slug: 'lantern-harbor',
  kontakt: { email: 'lantern@example.com', telefon: '030 23125 417', plz: '10999', city: 'Berlin', floor: 'B2' },
};

const PORTRAIT = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x13, 0x37, 0x42, 0x99]);

// Git ohne globale Konfiguration und ohne Einfluss eines umgebenden Hooks
const gitEnv: NodeJS.ProcessEnv = {
  ...process.env,
  GIT_CONFIG_GLOBAL: '/dev/null',
  GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'Test Author',
  GIT_AUTHOR_EMAIL: 'author@example.com',
  GIT_COMMITTER_NAME: 'Test Author',
  GIT_COMMITTER_EMAIL: 'author@example.com',
};
for (const name of ['CI', 'SITE_PRIVATE_DIR', 'GIT_DIR', 'GIT_WORK_TREE', 'GIT_INDEX_FILE']) delete gitEnv[name];

interface Fixture {
  root: string;
  repo: string;
  remote: string;
  privateDir: string;
  baseSha: string;
}

let fx: Fixture;

function git(cwd: string, ...args: string[]): string {
  return execFileSync('git', args, { cwd, env: gitEnv, encoding: 'utf8' }).trim();
}

async function commit(files: Record<string, string | Buffer>, message = 'Update files'): Promise<string> {
  for (const [path, content] of Object.entries(files)) {
    const file = join(fx.repo, path);
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, content);
  }
  git(fx.repo, 'add', '-A');
  git(fx.repo, 'commit', '-q', '--allow-empty', '-m', message);
  return git(fx.repo, 'rev-parse', 'HEAD');
}

async function createFixture(): Promise<Fixture> {
  const root = await mkdtemp(join(tmpdir(), 'site-kit-push-'));
  const repo = join(root, 'repo');
  const remote = join(root, 'remote.git');
  const privateDir = join(root, 'private');
  await mkdir(repo);
  await mkdir(join(privateDir, 'bilder'), { recursive: true });
  await writeFile(join(privateDir, 'angaben.json'), JSON.stringify(real, null, 2));
  await writeFile(join(privateDir, 'bilder', 'portrait.jpg'), PORTRAIT);
  git(root, 'init', '-q', '--bare', remote);
  git(repo, 'init', '-q', '-b', 'work');
  git(repo, 'remote', 'add', 'origin', remote);
  return { root, repo, remote, privateDir, baseSha: '' };
}

beforeEach(async () => {
  fx = await createFixture();
  fx.baseSha = await commit({ 'angaben.beispiel.json': JSON.stringify(example, null, 2) }, 'Add sample details');
  // Hooks sind im Test-Repo nicht eingerichtet, das Skript wird nur direkt gestartet
  git(fx.repo, 'push', '-q', 'origin', 'work:main', 'work:work');
});

afterEach(async () => {
  await rm(fx.root, { recursive: true, force: true });
});

function runHook(stdin: string, env: NodeJS.ProcessEnv = { SITE_PRIVATE_DIR: fx.privateDir }) {
  const result = spawnSync(process.execPath, [SCRIPT, 'origin', fx.remote], {
    cwd: fx.repo,
    input: stdin,
    encoding: 'utf8',
    env: { ...gitEnv, ...env },
  });
  if (result.error) throw result.error;
  const output = `${result.stdout}${result.stderr}`;
  return { status: result.status, output, lines: output.split(/\r?\n/) };
}

const updateLine = (sha: string): string => `refs/heads/work ${sha} refs/heads/work ${fx.baseSha}\n`;
const newBranchLine = (sha: string): string => `refs/heads/feature ${sha} refs/heads/feature ${ZERO}\n`;

function expectNoValues(output: string): void {
  const lower = output.toLowerCase();
  for (const value of ['lantern', '23125 417', '23125417', '23125-417']) expect(lower).not.toContain(value);
}

describe('AK-18 check-push: Abbruch unabhängig vom Inhalt', () => {
  it('AK-18 bricht bei Ziel refs/heads/main ab', async () => {
    const sha = await commit({ 'README.md': 'Hello world\n' });
    expect(runHook(`refs/heads/work ${sha} refs/heads/main ${fx.baseSha}\n`).status).toBe(1);
  });

  it('AK-18 bricht ohne SITE_PRIVATE_DIR ab', async () => {
    const sha = await commit({ 'README.md': 'Hello world\n' });
    expect(runHook(updateLine(sha), { SITE_PRIVATE_DIR: undefined }).status).toBe(1);
  });

  it('AK-18 bricht ab, wenn der private Ordner fehlt', async () => {
    const sha = await commit({ 'README.md': 'Hello world\n' });
    expect(runHook(updateLine(sha), { SITE_PRIVATE_DIR: join(fx.root, 'missing') }).status).toBe(1);
  });

  it('AK-18 bricht ab, wenn der private Ordner in einem Git-Repo liegt', async () => {
    const sha = await commit({ 'README.md': 'Hello world\n' });
    const inside = join(fx.repo, 'private');
    await mkdir(inside);
    await writeFile(join(inside, 'angaben.json'), JSON.stringify(real, null, 2));
    expect(runHook(updateLine(sha), { SITE_PRIVATE_DIR: inside }).status).toBe(1);
  });

  it('AK-18 bricht ab, wenn der private Ordner über einen Verweis in einem Git-Repo liegt', async () => {
    const sha = await commit({ 'README.md': 'Hello world\n' });
    const inside = join(fx.repo, 'private');
    await mkdir(inside);
    await writeFile(join(inside, 'angaben.json'), JSON.stringify(real, null, 2));
    const link = join(fx.root, 'private-link');
    await symlink(inside, link);
    expect(runHook(updateLine(sha), { SITE_PRIVATE_DIR: link }).status).toBe(1);
  });
});

describe('AK-18 check-push: erlaubter Inhalt geht durch', () => {
  it('AK-18 lässt sauberen Inhalt auf einem bestehenden Branch durch', async () => {
    const sha = await commit({ 'src/pages/index.astro': '<h1>Hello world</h1>\n' });
    expect(runHook(updateLine(sha)).status).toBe(0);
  });

  it('AK-18 lässt Beispielwerte, gleiche Werte an derselben Stelle und kurze Texte durch', async () => {
    const page = 'Sample Studio, sample-studio, info@example.com, 030 23125 000, Berlin, floor B2\n';
    const sha = await commit({ 'src/pages/index.astro': page }, 'Use Sample Studio in Berlin');
    expect(runHook(updateLine(sha)).status).toBe(0);
  });

  it('AK-18 lässt einen neuen Branch durch, wenn nur Commits auf dem bekannten origin/main Treffer haben', async () => {
    await commit({}, 'Mention lantern@example.com');
    git(fx.repo, 'push', '-q', 'origin', 'work:main', 'work:work');
    git(fx.repo, 'checkout', '-q', '-b', 'feature');
    const sha = await commit({ 'README.md': 'Hello world\n' });
    expect(runHook(newBranchLine(sha)).status).toBe(0);
  });

  it('AK-18 prüft das Löschen eines Branches nicht auf Treffer', async () => {
    git(fx.repo, 'checkout', '-q', '-b', 'leak');
    const sha = await commit({ 'notes.md': 'lantern@example.com\n' });
    git(fx.repo, 'push', '-q', 'origin', 'leak');
    expect(runHook(`(delete) ${ZERO} refs/heads/leak ${sha}\n`).status).toBe(0);
  });
});

describe('AK-18 check-push: Treffer in Dateien', () => {
  it('AK-18 findet Angaben ohne Rücksicht auf Groß- und Kleinschreibung', async () => {
    const sha = await commit({ 'src/pages/index.astro': '<a href="mailto:LANTERN@EXAMPLE.COM">Mail</a>\n' });
    const result = runHook(updateLine(sha));
    expect(result.status).toBe(1);
    expect(result.lines).toContain('site-kit: kontakt.email steht in src/pages/index.astro');
    expectNoValues(result.output);
  });

  it('AK-18 findet Angaben in Commits, die ein späterer Commit wieder entfernt', async () => {
    await commit({ 'notes.md': 'Visit lantern harbor studio\n' });
    git(fx.repo, 'rm', '-q', 'notes.md');
    const sha = await commit({});
    const result = runHook(updateLine(sha));
    expect(result.status).toBe(1);
    expect(result.lines).toContain('site-kit: name steht in notes.md');
    expectNoValues(result.output);
  });

  it('AK-18 erkennt Bilder aus bilder/ am unveränderten Dateiinhalt', async () => {
    const sha = await commit({ 'public/photo.jpg': PORTRAIT });
    const result = runHook(updateLine(sha));
    expect(result.status).toBe(1);
    expect(result.lines).toContain('site-kit: bilder/portrait.jpg steht in public/photo.jpg');
  });

  it('AK-18 findet Treffer auf einem neuen Branch bei bekanntem origin/main', async () => {
    git(fx.repo, 'checkout', '-q', '-b', 'feature');
    const sha = await commit({ 'src/pages/index.astro': 'lantern@example.com\n' });
    const result = runHook(newBranchLine(sha));
    expect(result.status).toBe(1);
    expect(result.lines).toContain('site-kit: kontakt.email steht in src/pages/index.astro');
    expectNoValues(result.output);
  });
});

describe('AK-18 check-push: Landesvorwahl ohne Plus', () => {
  it('AK-18 findet eine Telefonnummer im WhatsApp-Link, dort steht die Landesvorwahl ohne Plus', async () => {
    const sha = await commit({ 'a.txt': 'https://wa.me/493023125417\n', 'b.txt': 'phone=493023125417&text=Hallo\n' });
    const result = runHook(updateLine(sha));
    expect(result.status).toBe(1);
    expect(result.lines).toContain('site-kit: kontakt.telefon steht in a.txt');
    expect(result.lines).toContain('site-kit: kontakt.telefon steht in b.txt');
    expectNoValues(result.output);
  });

  it('AK-18 findet die Nummer im WhatsApp-Link auch, wenn sie in angaben.json mit 49 ohne Plus steht', async () => {
    const plain = { ...real, kontakt: { ...real.kontakt, telefon: '49 30 23125 417' } };
    await writeFile(join(fx.privateDir, 'angaben.json'), JSON.stringify(plain, null, 2));
    const sha = await commit({ 'a.txt': 'https://wa.me/493023125417\n', 'b.txt': '030 23125 417\n' });
    const result = runHook(updateLine(sha));
    expect(result.status).toBe(1);
    expect(result.lines).toContain('site-kit: kontakt.telefon steht in a.txt');
    expect(result.lines).toContain('site-kit: kontakt.telefon steht in b.txt');
  });

  it('AK-18 findet die Nummer, wenn 00 und 49 in angaben.json getrennt stehen', async () => {
    const spaced = { ...real, kontakt: { ...real.kontakt, telefon: '00 49 30 23125 417' } };
    await writeFile(join(fx.privateDir, 'angaben.json'), JSON.stringify(spaced, null, 2));
    const sha = await commit({ 'a.txt': 'tel:00493023125417\n' });
    expect(runHook(updateLine(sha)).lines).toContain('site-kit: kontakt.telefon steht in a.txt');
  });

  it('AK-18 hält 49 vor einer Postleitzahl nicht für eine Vorwahl', async () => {
    const sha = await commit({ 'id.txt': 'Referenz: 49-10-999\n' });
    expect(runHook(updateLine(sha)).status).toBe(0);
  });

  it('AK-18 hält eine längere Ziffernfolge nicht für die Telefonnummer', async () => {
    const sha = await commit({ 'id.txt': '1493023125417 4930231254170\n' });
    expect(runHook(updateLine(sha)).status).toBe(0);
  });
});

describe('AK-18 check-push: Telefonnummern und Ziffern in Dateien', () => {
  it('AK-18 findet Telefonnummern in anderer Schreibweise', async () => {
    const sha = await commit({ 'contact-a.txt': '+49 30 23125417\n', 'contact-b.txt': 'Call 030/23125-417\n' });
    const result = runHook(updateLine(sha));
    expect(result.status).toBe(1);
    expect(result.lines).toContain('site-kit: kontakt.telefon steht in contact-a.txt');
    expect(result.lines).toContain('site-kit: kontakt.telefon steht in contact-b.txt');
    expectNoValues(result.output);
  });

  it('AK-18 findet eine Telefonnummer, die in angaben.json als tel:-Link steht, in anderer Schreibweise', async () => {
    const linked = { ...real, kontakt: { ...real.kontakt, telefon: 'tel:+493023125417' } };
    await writeFile(join(fx.privateDir, 'angaben.json'), JSON.stringify(linked, null, 2));
    const sha = await commit({ 'contact.txt': 'Call 030 23125 417\n' });
    const result = runHook(updateLine(sha));
    expect(result.status).toBe(1);
    expect(result.lines).toContain('site-kit: kontakt.telefon steht in contact.txt');
    expect(result.output).not.toContain('tel:');
    expectNoValues(result.output);
  });

  it('AK-18 findet eine Ziffernfolge, die keine Telefonnummer ist, unverändert', async () => {
    const sha = await commit({ 'src/pages/contact.astro': '<p>10999 Berlin</p>\n' });
    const result = runHook(updateLine(sha));
    expect(result.status).toBe(1);
    expect(result.lines).toContain('site-kit: kontakt.plz steht in src/pages/contact.astro');
    expect(result.output).not.toContain('10999');
    expectNoValues(result.output);
  });
});

describe('AK-18 check-push: Treffer in Nachrichten und Dateinamen', () => {
  it('AK-18 findet Angaben in Commit-Nachrichten', async () => {
    const sha = await commit({ 'README.md': 'Hello world\n' }, 'Call 030 23125 417 tomorrow');
    const result = runHook(updateLine(sha));
    expect(result.status).toBe(1);
    expect(result.lines).toContain('site-kit: kontakt.telefon steht in Commit-Nachricht');
    expectNoValues(result.output);
  });

  it('AK-18 findet Angaben in Dateinamen und nennt den Namen nicht', async () => {
    const sha = await commit({ 'public/lantern-harbor.txt': 'Hello world\n' });
    const result = runHook(updateLine(sha));
    expect(result.status).toBe(1);
    expect(result.lines).toContain('site-kit: slug steht in einem Dateinamen');
    expectNoValues(result.output);
  });

  it('AK-18 nennt den Pfad nicht, wenn Dateiname und Inhalt einer Datei Angaben enthalten', async () => {
    const sha = await commit({ 'public/lantern-harbor.txt': 'Mail lantern@example.com\n' });
    const result = runHook(updateLine(sha));
    expect(result.status).toBe(1);
    expect(result.lines).toContain('site-kit: slug steht in einem Dateinamen');
    expect(result.lines).toContain('site-kit: kontakt.email steht in einem Dateinamen');
    const hits = result.lines.filter((line) => line.includes(' steht in '));
    expect(hits.filter((line) => !line.endsWith(' steht in einem Dateinamen'))).toEqual([]);
    expect(result.output).not.toContain('public/');
    expectNoValues(result.output);
  });
});
