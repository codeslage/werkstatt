import { describe, expect, it, vi } from 'vitest';

// Plan 05, T-29 (AK-11, AK-14, AK-15): das öffentliche Docs-Portal live. Läuft auf Anforderung nach einem Lauf von
// portal.yml in codeslage/platform, mit GITHUB_TOKEN des Inhabers (gh auth token), weil das Probe-Repo privat ist.
// Erwartet sind die Repos, die ihre Doku veröffentlichen; private Repos ohne Festlegung (cwk-sample-no-code) und
// `internal` (docs: none) fehlen. Die Probe-Seite in cwk-sample-no-code trägt eine erfundene Marke (Review PR-5b).

// Mehrere hundert Abrufe im Test der Probe-Marke.
vi.setConfig({ testTimeout: 120_000 });

const ORIGIN = 'https://docs.codeslage.de';
const PUBLISHED = ['werkstatt', 'cwk-sample', 'project-template', 'quiz'];
const HIDDEN = ['internal', 'cwk-sample-no-code'];
const PROBE = { repo: 'cwk-sample-no-code', path: 'docs/probe-intern.md', marker: 'cwk-probe-intern-7c1e' };

const get = (path: string) => fetch(`${ORIGIN}${path}`, { redirect: 'manual', signal: AbortSignal.timeout(15_000) });

/** Text einer Seite, die mit 200 geladen wurde. */
async function loaded(path: string): Promise<string> {
  const response = await get(path);
  if (response.status !== 200) throw new Error(`${path}: HTTP ${response.status}`);
  return response.text();
}

/** Inhalt der Probe-Seite direkt aus GitHub: Gibt es die Marke dort nicht mehr, prüft der Test nichts. */
async function probeText(): Promise<string> {
  const headers: Record<string, string> = { Accept: 'application/vnd.github.raw' };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const url = `https://api.github.com/repos/codeslage/${PROBE.repo}/contents/${PROBE.path}`;
  const response = await fetch(url, { headers, signal: AbortSignal.timeout(15_000) });
  if (!response.ok) throw new Error(`${PROBE.path}: HTTP ${response.status}`);
  return response.text();
}

describe(`${ORIGIN} (AK-11)`, () => {
  it('ist per HTTPS erreichbar und verweist auf jedes veröffentlichte Repo', async () => {
    const response = await get('/');
    expect(response.status).toBe(200);
    const html = await response.text();
    for (const repo of PUBLISHED) expect(html, repo).toContain(`href="/${repo}/"`);
  });

  it.each(PUBLISHED)('zeigt die Startseite von %s', async (repo) => {
    expect((await get(`/${repo}/`)).status).toBe(200);
  });

  it('zeigt Doku und Specs von werkstatt', async () => {
    expect((await get('/werkstatt/docs/prozess/sdd-ablauf/')).status).toBe(200);
    expect((await get('/werkstatt/specs/01-vision/')).status).toBe(200);
  });
});

describe(`${ORIGIN}: nichts Privates (AK-11, AK-14)`, () => {
  it.each(HIDDEN)('enthält %s nicht', async (repo) => {
    expect((await get(`/${repo}/`)).status).toBe(404);
  });

  // Review PR-5b, Befund 1: Startseite und Sitemap müssen geladen sein, sonst prüft der Fall nichts.
  it('nennt die privaten Repos weder auf der Startseite noch in der Sitemap', async () => {
    const texts = await Promise.all(['/', '/sitemap-0.xml'].map(loaded));
    expect(texts[1]).toContain(`${ORIGIN}/werkstatt/`);
    for (const repo of HIDDEN) {
      for (const text of texts) expect(text, repo).not.toContain(`/${repo}/`);
    }
  });

  // Review PR-5b, Befund 2: der Inhalt der privaten Probe-Seite steht auf keiner Seite des Portals.
  it('zeigt die Marke der privaten Probe-Seite auf keiner Seite', async () => {
    expect(await probeText()).toContain(PROBE.marker);
    const urls = [...(await loaded('/sitemap-0.xml')).matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1] ?? '');
    expect(urls.length).toBeGreaterThan(100);
    for (let start = 0; start < urls.length; start += 20) {
      const pages = await Promise.all(urls.slice(start, start + 20).map((url) => loaded(url.replace(ORIGIN, ''))));
      for (const [index, page] of pages.entries()) expect(page, urls[start + index]).not.toContain(PROBE.marker);
    }
  });
});
