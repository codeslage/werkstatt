import { describe, expect, it } from 'vitest';

// Plan 05, T-29 (AK-11, AK-14, AK-15): das öffentliche Docs-Portal live. Läuft auf Anforderung nach einem Lauf von
// portal.yml in codeslage/platform. Erwartet sind die Repos, die ihre Doku veröffentlichen; private Repos ohne
// Festlegung (cwk-sample-no-code) und `internal` (docs: none) fehlen.

const ORIGIN = 'https://docs.codeslage.de';
const PUBLISHED = ['werkstatt', 'cwk-sample', 'project-template', 'quiz'];
const HIDDEN = ['internal', 'cwk-sample-no-code'];

const get = (path: string) => fetch(`${ORIGIN}${path}`, { redirect: 'manual', signal: AbortSignal.timeout(15_000) });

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

  it('nennt die privaten Repos weder auf der Startseite noch in der Sitemap', async () => {
    const texts = [await (await get('/')).text(), await (await get('/sitemap-0.xml')).text()];
    for (const repo of HIDDEN) {
      for (const text of texts) expect(text, repo).not.toContain(`/${repo}/`);
    }
  });
});
