import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { parseProps } from '@codeslage/site-kit/schema';
import { buildSite } from './helpers/build-site.ts';

type BuiltSite = Awaited<ReturnType<typeof buildSite>>;
type JsonLd = Record<string, unknown>;

const BUILD_TIMEOUT = 60_000;

const THEME = {
  colors: {
    background: '#ffffff',
    surface: '#f4f4f4',
    text: '#1a1a1a',
    textMuted: '#555555',
    accent: '#0b5fff',
    onAccent: '#ffffff',
    border: '#cccccc',
  },
  fonts: { heading: 'Georgia, serif', body: 'system-ui, sans-serif' },
  spacing: { section: '4rem', gap: '1rem' },
  radius: '4px',
};

const LAYOUT_BASE = { title: 'Start', description: 'Beschreibung', siteName: 'Testladen', skipLabel: 'Zum Inhalt' };
const MINIMAL_BUSINESS = { name: 'Testladen', description: 'Frische Brötchen.', areaServed: ['Teststadt'] };
const ADDRESS = { street: 'Testweg 1', postalCode: '12345', city: 'Teststadt' };
const FULL_BUSINESS = {
  name: 'Testladen',
  description: 'Frische Brötchen und Kuchen.',
  areaServed: ['Teststadt', 'Testdorf'],
  telephone: '+493012345678',
  email: 'hallo@example.com',
  address: ADDRESS,
  image: '/bild.svg',
  priceRange: 'ab 2 €',
  profiles: ['https://profil.example/testladen'],
};

const EXPECTED_FULL_LD = {
  '@context': 'https://schema.org',
  '@type': 'LocalBusiness',
  name: FULL_BUSINESS.name,
  description: FULL_BUSINESS.description,
  url: 'https://beispiel.example/',
  image: 'https://beispiel.example/bild.svg',
  telephone: FULL_BUSINESS.telephone,
  email: FULL_BUSINESS.email,
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Testweg 1',
    postalCode: '12345',
    addressLocality: 'Teststadt',
    addressCountry: 'DE',
  },
  priceRange: FULL_BUSINESS.priceRange,
  sameAs: FULL_BUSINESS.profiles,
};

const BREAKOUT_TEXT = 'Beste Preise </script><script>window.kitBroken = 1</script> hier';
const OWN_ROBOTS = 'User-agent: *\nDisallow: /intern/\n';
const OWN_SITEMAP = '<?xml version="1.0" encoding="UTF-8"?>\n<!-- eigene Sitemap -->\n<urlset></urlset>\n';
const NOINDEX_PAGE =
  '<html lang="de"><head><meta name="robots" content="noindex"><title>Geheim</title></head><body></body></html>\n';
const NOT_FOUND_PAGE = '<html lang="de"><head><title>Nicht gefunden</title></head><body><p>404</p></body></html>\n';
// Leerzeichen um = sperren die Seite trotzdem; data-name ist kein name-Attribut und sperrt nicht.
const SPACED_NOINDEX_PAGE =
  '<html lang="de"><head><meta name = "robots" content = "noindex"><title>Gesperrt</title></head><body></body></html>\n';
const DATA_NAME_PAGE =
  '<html lang="de"><head><meta data-name="robots" content="noindex"><title>Offen</title></head><body></body></html>\n';
const SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"></svg>';

const P = 'SiteLayout.business';

// Fehlerfälle: Bezeichnung, Angaben von business, erwarteter Pfad in der Meldung.
const INVALID_CASES: [string, unknown, string][] = [
  ['fehlender name', { description: 'x', areaServed: ['A'] }, `${P}.name`],
  ['fehlende description', { name: 'x', areaServed: ['A'] }, `${P}.description`],
  ['fehlendes areaServed', { name: 'x', description: 'x' }, `${P}.areaServed`],
  ['leerer name', { ...MINIMAL_BUSINESS, name: '' }, `${P}.name`],
  ['leeres areaServed', { ...MINIMAL_BUSINESS, areaServed: [] }, `${P}.areaServed`],
  ['leerer Ort', { ...MINIMAL_BUSINESS, areaServed: ['A', ''] }, `${P}.areaServed.1`],
  ['Telefon national', { ...MINIMAL_BUSINESS, telephone: '03012345678' }, `${P}.telephone`],
  ['Telefon mit Leerzeichen', { ...MINIMAL_BUSINESS, telephone: '+49 30 1234' }, `${P}.telephone`],
  ['Telefon mit Strich', { ...MINIMAL_BUSINESS, telephone: '+49-301234' }, `${P}.telephone`],
  ['E-Mail ohne @', { ...MINIMAL_BUSINESS, email: 'hallo-example.com' }, `${P}.email`],
  ['leere E-Mail', { ...MINIMAL_BUSINESS, email: '' }, `${P}.email`],
  ['E-Mail mit doppeltem Punkt', { ...MINIMAL_BUSINESS, email: 'hallo..muster@example.com' }, `${P}.email`],
  ['Adresse ohne street', { ...MINIMAL_BUSINESS, address: { postalCode: '1', city: 'A' } }, `${P}.address.street`],
  ['Adresse mit leerer city', { ...MINIMAL_BUSINESS, address: { ...ADDRESS, city: '' } }, `${P}.address.city`],
  ['fremdes Bild', { ...MINIMAL_BUSINESS, image: 'https://fremd.example/b.png' }, `${P}.image`],
  ['Bild mit //', { ...MINIMAL_BUSINESS, image: '//fremd.example/b.png' }, `${P}.image`],
  ['leere priceRange', { ...MINIMAL_BUSINESS, priceRange: '' }, `${P}.priceRange`],
  ['leere profiles', { ...MINIMAL_BUSINESS, profiles: [] }, `${P}.profiles`],
  ['Profil mit http', { ...MINIMAL_BUSINESS, profiles: ['http://p.example/x'] }, `${P}.profiles.0`],
  ['Profil mit mailto', { ...MINIMAL_BUSINESS, profiles: ['mailto:a@example.com'] }, `${P}.profiles.0`],
  ['business als Text', 'Testladen', P],
];

const BUSINESS_KEYS = ['name', 'description', 'areaServed', 'telephone', 'email', 'address', 'image', 'priceRange'];

// Seite mit SiteLayout; ohne business wird die Angabe gar nicht übergeben.
function layoutPage(business?: unknown): string {
  const line = business === undefined ? '' : `const business = ${JSON.stringify(business)};`;
  const attr = business === undefined ? '' : ' business={business}';
  return `---
import SiteLayout from '@codeslage/site-kit/SiteLayout.astro';
${line}
---
<SiteLayout title="Teststart" description="Testbeschreibung" siteName="Testladen" skipLabel="Zum Inhalt"${attr}>
  <p>Inhalt</p>
</SiteLayout>
`;
}

function customConfig(options: unknown): string {
  return `import { siteKit } from "@codeslage/site-kit";
export default { trailingSlash: "always", build: { format: "directory", inlineStylesheets: "never" }, integrations: [siteKit(${JSON.stringify(options)})] };
`;
}

function errorOf(business: unknown): string {
  try {
    parseProps('SiteLayout', { ...LAYOUT_BASE, business });
  } catch (error) {
    if (!(error instanceof Error)) throw new Error('parseProps hat keinen Error geworfen', { cause: error });
    return error.message;
  }
  throw new Error('parseProps hat nicht geworfen');
}

function linePattern(path: string, rest = '\\S'): RegExp {
  return new RegExp(`^site-kit: ${path.replace(/\./g, '\\.')}: ${rest}`, 'm');
}

function jsonLdBlocks(html: string): string[] {
  return [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map(
    (m) => m[1] ?? '',
  );
}

function locsOf(sitemap: string | undefined): string[] {
  return [...(sitemap ?? '').matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map((m) => m[1] ?? '');
}

async function htmlOf(site: BuiltSite, path: string): Promise<string> {
  const html = await site.built(path);
  if (html === undefined) throw new Error(`${path} fehlt im Build`);
  return html;
}

// Genau ein JSON-LD im ganzen Dokument, und dieses steht im <head>.
async function singleJsonLd(site: BuiltSite, path: string): Promise<{ raw: string; data: JsonLd }> {
  const html = await htmlOf(site, path);
  expect(jsonLdBlocks(html)).toHaveLength(1);
  const headBlocks = jsonLdBlocks(html.split('</head>')[0] ?? '');
  expect(headBlocks).toHaveLength(1);
  const raw = headBlocks[0] ?? '';
  return { raw, data: JSON.parse(raw) as JsonLd };
}

// Baut einmal je describe und räumt immer auf; der Getter prüft, dass der Build gelang.
function useBuild(options: unknown, files: Record<string, string>): () => BuiltSite {
  let site: BuiltSite | undefined;
  beforeAll(async () => {
    site = await buildSite({ options, files });
  }, BUILD_TIMEOUT);
  afterAll(async () => {
    await site?.cleanup();
  }, BUILD_TIMEOUT);
  return () => {
    if (!site) throw new Error('Build fehlt');
    expect(site.ok, site.output).toBe(true);
    return site;
  };
}

// Eigener Build je Test mit THEME und live; räumt immer auf.
function itBuilds(name: string, live: boolean, files: Record<string, string>, check: (s: BuiltSite) => Promise<void>) {
  it(
    name,
    async () => {
      const site = await buildSite({ options: { theme: THEME, live }, files });
      try {
        await check(site);
      } finally {
        await site.cleanup();
      }
    },
    BUILD_TIMEOUT,
  );
}

describe('AK-19: Schema für SiteLayout.business', () => {
  it('AK-19: gültige Angaben minimal und vollständig werden geprüft zurückgegeben', () => {
    const minimal = parseProps('SiteLayout', { ...LAYOUT_BASE, business: MINIMAL_BUSINESS }) as { business?: unknown };
    expect(minimal.business).toEqual(MINIMAL_BUSINESS);
    const full = parseProps('SiteLayout', { ...LAYOUT_BASE, business: FULL_BUSINESS }) as { business?: unknown };
    expect(full.business).toEqual(FULL_BUSINESS);
  });

  it.each(INVALID_CASES)('AK-19: %s ergibt einen Fehler mit Pfad %#', (_label, business, path) => {
    expect(errorOf(business)).toMatch(linePattern(path));
  });

  it('AK-19: eingegebene Werte stehen nicht in der Meldung', () => {
    const message = errorOf({ ...MINIMAL_BUSINESS, telephone: '0301234XYZ', email: 'nichtgueltigXYZ' });
    expect(message).toMatch(linePattern(`${P}.telephone`));
    expect(message).toMatch(linePattern(`${P}.email`));
    expect(message).not.toContain('0301234XYZ');
    expect(message).not.toContain('nichtgueltigXYZ');
  });

  it('AK-19: unbekannte Angabe nennt erlaubte Namen, nie den fremden Namen', () => {
    const message = errorOf({ ...MINIMAL_BUSINESS, faxNummerXyz: '1' });
    expect(message).toMatch(linePattern(P, 'unbekannte Angabe, erlaubt sind '));
    expect(message).not.toContain('faxNummerXyz');
    for (const key of [...BUSINESS_KEYS, 'profiles']) expect(message).toContain(key);
    const addressMessage = errorOf({ ...MINIMAL_BUSINESS, address: { ...ADDRESS, landXyz: 'DE' } });
    expect(addressMessage).toMatch(linePattern(`${P}.address`, 'unbekannte Angabe, erlaubt sind '));
    expect(addressMessage).not.toContain('landXyz');
    for (const key of ['street', 'postalCode', 'city']) expect(addressMessage).toContain(key);
  });
});

describe('AK-19: Build mit live: true', () => {
  const site = useBuild(
    { theme: THEME, live: true },
    {
      'src/pages/index.astro': layoutPage(FULL_BUSINESS),
      'src/pages/zeta/index.astro': layoutPage(FULL_BUSINESS),
      'src/pages/alpha/index.astro': layoutPage(FULL_BUSINESS),
      'src/pages/geheim/index.astro': NOINDEX_PAGE,
      'src/pages/404.astro': NOT_FOUND_PAGE,
      'public/leerzeichen/index.html': SPACED_NOINDEX_PAGE,
      'public/datenname/index.html': DATA_NAME_PAGE,
      'public/bild.svg': SVG,
    },
  );

  it('AK-19: JSON-LD enthält alle Angaben als LocalBusiness mit absoluten Adressen', async () => {
    const { data } = await singleJsonLd(site(), 'index.html');
    expect(data).toMatchObject(EXPECTED_FULL_LD);
    // Die Form der Einträge legt der Vertrag nicht fest, nur dass beide Orte genannt sind.
    expect(JSON.stringify(data.areaServed)).toContain('Teststadt');
    expect(JSON.stringify(data.areaServed)).toContain('Testdorf');
  });

  it('AK-19: url zeigt auch auf Unterseiten auf die Startseite', async () => {
    const { data } = await singleJsonLd(site(), 'alpha/index.html');
    expect(data.url).toBe('https://beispiel.example/');
  });

  it('AK-19: sitemap.xml listet alphabetisch alle Seiten ohne 404 und ohne noindex', async () => {
    const sitemap = await site().built('sitemap.xml');
    expect(sitemap).toBeDefined();
    expect(locsOf(sitemap)).toEqual([
      'https://beispiel.example/',
      'https://beispiel.example/alpha/',
      'https://beispiel.example/datenname/',
      'https://beispiel.example/zeta/',
    ]);
  });

  it('AK-19: noindex mit Leerzeichen um = sperrt, data-name="robots" sperrt nicht', async () => {
    expect(await site().built('leerzeichen/index.html')).toBeDefined();
    const locs = locsOf(await site().built('sitemap.xml'));
    expect(locs).not.toContain('https://beispiel.example/leerzeichen/');
    expect(locs).toContain('https://beispiel.example/datenname/');
  });

  it('AK-19: robots.txt erlaubt alles und nennt die Sitemap absolut', async () => {
    const robots = await site().built('robots.txt');
    expect(robots).toBeDefined();
    const lines = (robots ?? '').split(/\r?\n/).map((line) => line.trim());
    expect(lines).toContain('User-agent: *');
    expect(lines).toContain('Allow: /');
    expect(lines).toContain('Sitemap: https://beispiel.example/sitemap.xml');
  });
});

describe('AK-19: Build mit live: false', () => {
  const site = useBuild(
    { theme: THEME, live: false },
    {
      'src/pages/index.astro': layoutPage({ ...MINIMAL_BUSINESS, description: BREAKOUT_TEXT }),
      'src/pages/ohne/index.astro': layoutPage(),
    },
  );

  it('AK-19: fehlende Angaben fehlen auch im JSON-LD', async () => {
    const { data } = await singleJsonLd(site(), 'index.html');
    expect(data).toMatchObject({ '@context': 'https://schema.org', '@type': 'LocalBusiness', name: 'Testladen' });
    for (const key of ['telephone', 'email', 'address', 'image', 'priceRange', 'sameAs']) {
      expect(data).not.toHaveProperty(key);
    }
  });

  it('AK-19: </script> im Text beendet das Element nicht', async () => {
    expect(await htmlOf(site(), 'index.html')).not.toContain('<script>window.kitBroken');
    const { raw, data } = await singleJsonLd(site(), 'index.html');
    expect(raw).not.toContain('<');
    expect(data.description).toBe(BREAKOUT_TEXT);
  });

  it('AK-19: ohne business gibt es kein JSON-LD', async () => {
    expect(jsonLdBlocks(await htmlOf(site(), 'ohne/index.html'))).toHaveLength(0);
  });

  it('AK-19: weder sitemap.xml noch robots.txt entstehen', async () => {
    expect(await site().built('sitemap.xml')).toBeUndefined();
    expect(await site().built('robots.txt')).toBeUndefined();
  });
});

describe('AK-19: eigene Dateien und fehlendes site', () => {
  const index = layoutPage(MINIMAL_BUSINESS);
  const files = { 'src/pages/index.astro': index, 'public/robots.txt': OWN_ROBOTS };

  for (const live of [true, false]) {
    const name = `AK-19: eigene robots.txt und sitemap.xml bleiben bei live: ${live} unverändert`;
    itBuilds(name, live, { ...files, 'public/sitemap.xml': OWN_SITEMAP }, async (site) => {
      expect(site.ok, site.output).toBe(true);
      expect(await site.built('robots.txt')).toBe(OWN_ROBOTS);
      expect(await site.built('sitemap.xml')).toBe(OWN_SITEMAP);
    });
  }

  itBuilds('AK-19: nur eigene robots.txt: sie bleibt, die Sitemap entsteht trotzdem', true, files, async (site) => {
    expect(site.ok, site.output).toBe(true);
    expect(await site.built('robots.txt')).toBe(OWN_ROBOTS);
    expect(locsOf(await site.built('sitemap.xml'))).toEqual(['https://beispiel.example/']);
  });

  const noSite = { 'astro.config.mjs': customConfig({ theme: THEME, live: true }), 'src/pages/index.astro': index };
  itBuilds('AK-19: Build mit live: true ohne site bricht mit Meldung ab', true, noSite, async (site) => {
    expect(site.ok).toBe(false);
    expect(site.output).toContain('site-kit: site fehlt in der Astro-Konfiguration');
  });
});
