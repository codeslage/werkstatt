import { beforeAll, describe, expect, it } from 'vitest';

// Plan 05, T-33 (AK-13, AK-14): Das interne Docs-Portal ist ohne Anmeldung über keinen Weg lesbar. Cloudflare Access
// leitet jeden Abruf zur Anmeldung um (<team>.cloudflareaccess.com) oder lehnt ihn ab. Geprüft werden die Domain, die
// `pages.dev`-Adresse und eine Vorschau-Adresse. Die `pages.dev`-Adresse kommt aus demselben Attribut wie in Tofu
// (`subdomain` des Pages-Projekts, infra/tofu/live/docs.tf), die Vorschau aus der neuesten Bereitstellung. Läuft auf
// Anforderung (wöchentlich im Drift-Check ab PR-6b), mit CLOUDFLARE_API_TOKEN (Pages Read) und CLOUDFLARE_ACCOUNT_ID.

const DOMAIN = 'https://docs-internal.codeslage.de';
const PROJECT = 'codeslage-docs-internal';
const PATHS = {
  Startseite: '/',
  'tiefe Seite': '/werkstatt/docs/prozess/sdd-ablauf/',
  Suchindex: '/pagefind/pagefind-entry.json',
  Sitemap: '/sitemap-index.xml',
};
const REDIRECTS = new Set([301, 302, 303, 307, 308]);

/** Cloudflare-API mit dem Token aus der Umgebung; nur `result` in der erwarteten Form (Artikel VII). */
async function cloudflare(path: string): Promise<unknown> {
  const token = process.env.CLOUDFLARE_API_TOKEN;
  const account = process.env.CLOUDFLARE_ACCOUNT_ID;
  if (!token || !account) throw new Error('CLOUDFLARE_API_TOKEN und CLOUDFLARE_ACCOUNT_ID fehlen');
  const url = `https://api.cloudflare.com/client/v4/accounts/${account}/pages/projects/${PROJECT}${path}`;
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error(`Cloudflare ${PROJECT}${path}: HTTP ${response.status}`);
  return ((await response.json()) as { result?: unknown }).result;
}

/** Host unter pages.dev, wie Cloudflare ihn liefert (`x.pages.dev` bzw. `https://<hash>.x.pages.dev`). */
function pagesHost(value: unknown, what: string): string {
  const host = typeof value === 'string' ? value.replace(/^https:\/\//, '').replace(/\/$/, '') : '';
  if (!/^[a-z0-9.-]+\.pages\.dev$/.test(host)) throw new Error(`Unerwartete Antwort von Cloudflare: ${what}`);
  return host;
}

/** Ohne Anmeldung: Umleitung zur Anmeldung bei Access oder Ablehnung, nie Inhalt. */
async function expectDenied(url: string): Promise<void> {
  const response = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(15_000) });
  if (REDIRECTS.has(response.status)) {
    const location = new URL(response.headers.get('location') ?? '', url);
    expect(location.hostname, url).toMatch(/\.cloudflareaccess\.com$/);
    expect(location.pathname, url).toContain('/cdn-cgi/access/login');
    return;
  }
  expect([401, 403], `${url}: HTTP ${response.status}`).toContain(response.status);
}

describe(`${DOMAIN} ohne Anmeldung (AK-13, AK-14)`, () => {
  it.each(Object.entries(PATHS))('%s wird umgeleitet oder abgelehnt', async (_, path) => {
    await expectDenied(`${DOMAIN}${path}`);
  });
});

describe('pages.dev- und Vorschau-Adressen ohne Anmeldung (AK-13)', () => {
  let production = '';
  let preview = '';

  beforeAll(async () => {
    const project = (await cloudflare('')) as { subdomain?: unknown } | null;
    production = pagesHost(project?.subdomain, 'subdomain');
    const deployments = await cloudflare('/deployments');
    if (!Array.isArray(deployments) || deployments.length === 0) throw new Error(`${PROJECT}: keine Bereitstellung`);
    preview = pagesHost((deployments[0] as { url?: unknown }).url, 'url der Bereitstellung');
  });

  it('die Vorschau-Adresse gehört zum Projekt', () => {
    expect(preview.endsWith(`.${production}`)).toBe(true);
  });

  it.each(Object.entries(PATHS))('pages.dev, %s wird umgeleitet oder abgelehnt', async (_, path) => {
    await expectDenied(`https://${production}${path}`);
  });

  it.each(Object.entries(PATHS))('Vorschau, %s wird umgeleitet oder abgelehnt', async (_, path) => {
    await expectDenied(`https://${preview}${path}`);
  });
});
