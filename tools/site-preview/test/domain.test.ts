import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { domainFrom } from '../src/cloudflare.ts';
import { upload } from '../src/upload.ts';

const PAGES = 'codeslage-vorschau-a.pages.dev';
const DOMAIN = 'vorschau-beispiel.codeslage.de';
const LOGIN = 'https://codeslage.cloudflareaccess.com/cdn-cgi/access/login/x';
const body = (domains: unknown) => ({ result: { domains } });

describe('Adresse der Vorschau', () => {
  it('AK-17 übernimmt die Vorschau-Adresse des Projekts', () => {
    expect(domainFrom(body([PAGES, DOMAIN]))).toBe(DOMAIN);
  });

  it.each([
    { domains: [] },
    { domains: [PAGES] },
    { domains: ['codeslage.de'] },
    { domains: ['vorschau--.codeslage.de'] },
    { domains: [DOMAIN, 'vorschau-b.codeslage.de'] },
  ])('AK-17 lehnt $domains als nicht eindeutig ab', ({ domains }) => {
    expect(() => domainFrom(body(domains))).toThrow('genau eine Adresse');
  });

  it.each([{ domains: undefined }, { domains: DOMAIN }, { domains: [[DOMAIN]] }])(
    'AK-17 lehnt $domains ab, weil es keine Liste von Texten ist',
    ({ domains }) => {
      expect(() => domainFrom(body(domains))).toThrow('keine gültige Liste');
    },
  );

  it('AK-17 schlägt beim Stil-Upload Alarm, wenn danach nur die eigene Domain offen ist', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'site-preview-'));
    let deployed = false;
    const environment = {
      fetch: async (input: string | URL | Request) => {
        const { host } = new URL(input instanceof Request ? input.url : input);
        if (deployed && host === DOMAIN) return new Response(null, { status: 200 });
        return new Response(null, { status: 302, headers: { location: LOGIN } });
      },
      pagesHost: async (project: string) => `${project}.pages.dev`,
      domain: async () => DOMAIN,
      confirm: async () => true,
      deploy: async ({ project }: { project: string }) => {
        deployed = true;
        return `https://abc123.${project}.pages.dev`;
      },
    };
    try {
      await writeFile(join(dir, 'index.html'), '<meta name="robots" content="noindex">');
      await writeFile(join(dir, '_headers'), '/*\n  X-Robots-Tag: noindex\n');
      await expect(upload({ id: 'b', dir, style: 'creme' }, environment)).rejects.toThrow(
        /^ACHTUNG.*vorschau-beispiel/,
      );
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });
});
