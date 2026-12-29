import { execFile, execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { promisify } from 'node:util';

import type { UploadEnvironment } from './upload.ts';

const run = promisify(execFile);

const KEYCHAIN_SERVICE = 'codeslage-vorschau';
const API = 'https://api.cloudflare.com/client/v4';
const API_TIMEOUT_MS = 15_000;
const DEPLOY_TIMEOUT_MS = 10 * 60_000;
const WRANGLER = join(import.meta.dirname, '..', 'node_modules', '.bin', 'wrangler');
const ACCOUNT_ID = /^[0-9a-f]{32}$/;
const PAGES_HOST = /^[a-z0-9-]+\.pages\.dev$/;
const PREVIEW_DOMAIN = /^vorschau-[a-z0-9]([a-z0-9-]{0,50}[a-z0-9])?\.codeslage\.de$/;
const DEPLOYED_URL = /https:\/\/[a-z0-9-]+\.[a-z0-9-]+\.pages\.dev/;

interface Credentials {
  accountId: string;
  token: string;
}

function keychain(args: string[]): string {
  try {
    return execFileSync('security', ['find-generic-password', '-s', KEYCHAIN_SERVICE, ...args], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    });
  } catch {
    throw new Error(
      `Eintrag "${KEYCHAIN_SERVICE}" im Schlüsselbund nicht lesbar (Konto-ID als Kontoname, Token als Passwort).`,
    );
  }
}

/** Konto-ID und Token aus dem Schlüsselbund; sie werden nie ausgegeben und nie als Argument weitergereicht. */
export function readCredentials(): Credentials {
  const accountId = /"acct"<blob>="([^"]*)"/.exec(keychain([]))?.[1] ?? '';
  if (!ACCOUNT_ID.test(accountId))
    throw new Error(`Der Kontoname des Eintrags "${KEYCHAIN_SERVICE}" ist keine Konto-ID.`);
  const token = keychain(['-w']).trim();
  if (token === '') throw new Error(`Der Eintrag "${KEYCHAIN_SERVICE}" enthält keinen Token.`);
  return { accountId, token };
}

function pagesHostFrom(body: unknown): string {
  const subdomain = (body as { result?: { subdomain?: unknown } } | null)?.result?.subdomain;
  if (typeof subdomain !== 'string' || !PAGES_HOST.test(subdomain)) {
    throw new Error('Cloudflare lieferte keine gültige pages.dev-Adresse für das Projekt.');
  }
  return subdomain;
}

/** Genau eine Vorschau-Adresse, sonst wäre unklar, welche Sperre zu prüfen ist. */
export function domainFrom(body: unknown): string {
  const domains = (body as { result?: { domains?: unknown } } | null)?.result?.domains;
  if (!Array.isArray(domains) || !domains.every((name) => typeof name === 'string')) {
    throw new Error('Cloudflare lieferte keine gültige Liste der Adressen für das Projekt.');
  }
  const matches = domains.filter((name) => PREVIEW_DOMAIN.test(name));
  const [domain] = matches;
  if (domain === undefined || matches.length > 1) {
    throw new Error('Das Projekt braucht genau eine Adresse vorschau-<name>.codeslage.de.');
  }
  return domain;
}

async function fetchProject(credentials: Credentials, project: string): Promise<unknown> {
  const response = await fetch(`${API}/accounts/${credentials.accountId}/pages/projects/${project}`, {
    headers: { authorization: `Bearer ${credentials.token}` },
    signal: AbortSignal.timeout(API_TIMEOUT_MS),
  });
  if (!response.ok)
    throw new Error(`Cloudflare-Abfrage zum Projekt ${project} fehlgeschlagen (HTTP ${response.status}).`);
  return response.json();
}

async function runWrangler(credentials: Credentials, project: string, dir: string, branch: string): Promise<string> {
  const args = ['pages', 'deploy', dir, '--project-name', project, '--branch', branch];
  args.push('--commit-dirty=true', '--commit-message', 'Vorschau');
  try {
    const { stdout } = await run(WRANGLER, args, {
      timeout: DEPLOY_TIMEOUT_MS,
      env: {
        ...process.env,
        CLOUDFLARE_API_TOKEN: credentials.token,
        CLOUDFLARE_ACCOUNT_ID: credentials.accountId,
        WRANGLER_SEND_METRICS: 'false',
      },
    });
    return stdout;
  } catch (error) {
    // Die Fehlermeldung nennt Befehl und Argumente, aber keine Zugangsdaten; die stehen nur in der Umgebung.
    throw new Error(`wrangler ist fehlgeschlagen: ${error instanceof Error ? error.message : String(error)}`, {
      cause: error,
    });
  }
}

async function deployWithWrangler(
  credentials: Credentials,
  target: Parameters<UploadEnvironment['deploy']>[0],
): Promise<string> {
  const output = await runWrangler(credentials, target.project, target.dir, target.branch);
  const url = DEPLOYED_URL.exec(output)?.[0];
  if (url === undefined) {
    throw new Error(
      `ACHTUNG: Der Upload lief, aber die Adresse des neuen Stands fehlt in der Ausgabe von wrangler. Der Stand ist ungeprüft und muss sofort gelöscht werden (Projekt ${target.project}).`,
    );
  }
  return url;
}

export function cloudflareEnvironment(
  credentials: Credentials,
): Pick<UploadEnvironment, 'pagesHost' | 'domain' | 'deploy'> {
  return {
    pagesHost: async (project) => pagesHostFrom(await fetchProject(credentials, project)),
    domain: async (project) => domainFrom(await fetchProject(credentials, project)),
    deploy: async (target) => deployWithWrangler(credentials, target),
  };
}
