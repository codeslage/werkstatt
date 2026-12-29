import { randomUUID } from 'node:crypto';

import { checkBuild, findImage } from './build-check.ts';
import { isLocked } from './lock.ts';

export { checkBuild };

export interface UploadInput {
  id: 'a' | 'b';
  dir: string;
  style?: string;
}

export interface UploadEnvironment {
  fetch: typeof fetch;
  pagesHost: (project: string) => Promise<string>;
  domain: (project: string) => Promise<string>;
  confirm: (text: string) => Promise<boolean>;
  deploy: (target: { project: string; dir: string; branch: string }) => Promise<string>;
}

const IDS = new Set(['a', 'b']);
const STYLE = /^[a-z0-9-]+$/;
const MAIN_BRANCH = 'main';

function validate(input: UploadInput): void {
  if (!IDS.has(input.id)) throw new Error(`Unbekannte Kennung: ${JSON.stringify(input.id)}`);
  // `main` ist der Zweig der Hauptvorschau und würde sie überschreiben.
  if (input.style !== undefined && (!STYLE.test(input.style) || input.style === MAIN_BRANCH)) {
    throw new Error(
      `Ungültiger Stil: ${JSON.stringify(input.style)} (erlaubt: Kleinbuchstaben, Ziffern, Bindestrich, nicht main)`,
    );
  }
}

async function unlocked(environment: UploadEnvironment, urls: string[]): Promise<string[]> {
  const results = await Promise.all(urls.map(async (url) => ((await isLocked(environment.fetch, url)) ? [] : [url])));
  return results.flat();
}

async function checkLockBeforeUpload(environment: UploadEnvironment, hosts: string[]): Promise<void> {
  const open = await unlocked(
    environment,
    hosts.map((host) => `https://${host}/`),
  );
  if (open.length > 0) throw new Error(`Sperre nicht nachgewiesen, kein Upload: ${open.join(', ')}`);
}

async function checkLockAfterUpload(environment: UploadEnvironment, paths: string[], hosts: string[]): Promise<void> {
  const open = await unlocked(
    environment,
    hosts.flatMap((host) => paths.map((path) => `https://${host}${path}`)),
  );
  if (open.length > 0) {
    throw new Error(
      `ACHTUNG: Der neue Stand ist ohne Anmeldung erreichbar (${open.join(', ')}) und muss sofort gelöscht werden.`,
    );
  }
}

export async function upload(input: UploadInput, environment: UploadEnvironment): Promise<{ url: string }> {
  validate(input);
  const problems = await checkBuild(input.dir);
  if (problems.length > 0) throw new Error(`Der Build ist nicht hochladbar:\n${problems.join('\n')}`);

  // Vor dem Upload ermittelt: Danach darf kein Lesefehler die Prüfung der Sperre verhindern.
  const image = await findImage(input.dir);
  const paths = image === undefined ? ['/'] : ['/', image];

  const project = `codeslage-vorschau-${input.id}`;
  const pagesHost = await environment.pagesHost(project);
  const domain = await environment.domain(project);
  const targetHost = input.style === undefined ? domain : `${input.style}.${pagesHost}`;
  // Die erfundene Unteradresse belegt, dass die Platzhalter-Regel der Access-Anwendung greift.
  await checkLockBeforeUpload(environment, [domain, pagesHost, `probe-${randomUUID()}.${pagesHost}`]);

  const target = `https://${targetHost}`;
  if (!(await environment.confirm(`Ordner ${input.dir} nach ${target} hochladen?`))) throw new Error('Abgebrochen');

  const deployed = await environment.deploy({ project, dir: input.dir, branch: input.style ?? MAIN_BRANCH });
  await checkLockAfterUpload(environment, paths, [...new Set([new URL(deployed).host, targetHost, domain])]);
  return { url: target };
}
