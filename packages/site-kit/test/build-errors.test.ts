// Abnahmetests über echte Builds: AK-4 (bei fehlender oder ungültiger Angabe entsteht keine Seite, die Meldung nennt
// Bauteil und Angabe) und AK-14 (Sperre für Suchmaschinen per Meta-Angabe und _headers, abschaltbar mit live: true).
import { stripVTControlCharacters } from 'node:util';
import { describe, expect, it, vi } from 'vitest';
import { buildSite } from './helpers/build-site.ts';

// Ein Build dauert einige Sekunden
vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

type Data = Record<string, unknown>;
type BuiltSite = Awaited<ReturnType<typeof buildSite>>;

interface PageParts {
  layout?: Data;
  header?: Data;
  footer?: Data;
  body?: string;
}

interface FailureCase {
  name: string;
  files: Record<string, string>;
  options?: unknown;
  line: string;
}

const theme: Data = {
  colors: {
    background: '#ffffff',
    surface: '#f4f1ea',
    text: '#1a1a1a',
    textMuted: '#555555',
    accent: '#0b5fff',
    onAccent: '#ffffff',
    border: '#cccccc',
  },
  fonts: { heading: 'Georgia, serif', body: 'system-ui, sans-serif' },
  spacing: { section: '4rem', gap: '16px' },
  radius: '0.5rem',
};

const layout: Data = {
  title: 'Startseite',
  description: 'Eine erfundene Seite zum Testen.',
  siteName: 'Testladen',
  skipLabel: 'Zum Inhalt',
};
const header: Data = { name: 'Testladen', links: [{ label: 'Start', href: '/' }], menuLabel: 'Menü' };
const footer: Data = { name: 'Testladen', legalLinks: [{ label: 'Impressum', href: '/impressum/' }] };
const logo = { src: '/logo.svg', alt: 'Logo Testladen' };

const CUSTOM_HEADER_LINE = 'Cache-Control: public, max-age=31536000, immutable';
const CUSTOM_HEADERS = `/_astro/*\n  ${CUSTOM_HEADER_LINE}\n`;
const PAGES = ['index.html', 'impressum/index.html'];

function page(parts: PageParts = {}): string {
  return [
    '---',
    "import SiteLayout from '@codeslage/site-kit/SiteLayout.astro';",
    "import SiteHeader from '@codeslage/site-kit/SiteHeader.astro';",
    "import SiteFooter from '@codeslage/site-kit/SiteFooter.astro';",
    "import LegalPage from '@codeslage/site-kit/LegalPage.astro';",
    `const layoutProps = ${JSON.stringify(parts.layout ?? layout)};`,
    `const headerProps = ${JSON.stringify(parts.header ?? header)};`,
    `const footerProps = ${JSON.stringify(parts.footer ?? footer)};`,
    '---',
    '<SiteLayout {...layoutProps}>',
    '  <Fragment slot="header"><SiteHeader {...headerProps} /></Fragment>',
    `  ${parts.body ?? '<p>Erfundener Inhalt.</p>'}`,
    '  <Fragment slot="footer"><SiteFooter {...footerProps} /></Fragment>',
    '</SiteLayout>',
    '',
  ].join('\n');
}

function index(parts: PageParts): Record<string, string> {
  return { 'src/pages/index.astro': page(parts) };
}

function without(data: Data, key: string): Data {
  return Object.fromEntries(Object.entries(data).filter(([name]) => name !== key));
}

async function withBuild(options: unknown, files: Record<string, string>, check: (site: BuiltSite) => Promise<void>) {
  const site = await buildSite({ options, files });
  try {
    await check(site);
  } finally {
    await site.cleanup();
  }
}

// Inhalte von <meta name="robots" ...> in einer HTML-Seite
function robotsDirectives(html: string): string[] {
  const tags = html.match(/<meta\b[^>]*>/gi) ?? [];
  return tags
    .filter((tag) => /\bname\s*=\s*["']?robots["'\s/>]/i.test(tag))
    .map((tag) => /\bcontent\s*=\s*["']([^"']*)["']/i.exec(tag)?.[1] ?? '');
}

// Header-Zeilen, die eine _headers-Datei für genau diesen Pfad setzt
function headersFor(text: string, path: string): string[] {
  const result: string[] = [];
  let inBlock = false;
  for (const line of text.split(/\r?\n/)) {
    if (line.trim() === '' || line.trim().startsWith('#')) continue;
    if (!/^\s/.test(line)) inBlock = line.trim() === path;
    else if (inBlock) result.push(line.trim());
  }
  return result;
}

const legalBody = '<LegalPage title="Impressum"><p>Erfundener Text.</p></LegalPage>';

const failures: FailureCase[] = [
  {
    name: 'fehlende Pflichtangabe',
    files: index({ header: without(header, 'menuLabel') }),
    line: 'SiteHeader.menuLabel',
  },
  { name: 'fehlende Pflichtangabe', files: index({ layout: without(layout, 'title') }), line: 'SiteLayout.title' },
  {
    name: 'ungültige Pflichtangabe',
    files: index({ footer: { ...footer, legalLinks: [{ label: 'Impressum', href: 'javascript:void(0)' }] } }),
    line: 'SiteFooter.legalLinks.0.href',
  },
  { name: 'ungültige Pflichtangabe', files: index({ header: { ...header, links: [] } }), line: 'SiteHeader.links' },
  { name: 'ungültige optionale Angabe', files: index({ layout: { ...layout, image: '' } }), line: 'SiteLayout.image' },
  {
    name: 'ungültige optionale Angabe',
    files: index({ header: { ...header, logo: { ...logo, alt: '' } } }),
    line: 'SiteHeader.logo.alt',
  },
  {
    name: 'ungültige optionale Angabe',
    files: index({ footer: { ...footer, links: [{ label: 'Blog', href: '//fremd.example/' }] } }),
    line: 'SiteFooter.links.0.href',
  },
  {
    name: 'fehlender Text',
    files: index({ body: '<LegalPage title="Impressum"></LegalPage>' }),
    line: 'LegalPage.text',
  },
  {
    name: 'versteckter Text (hidden)',
    files: index({ body: '<LegalPage title="Impressum"><p hidden>Erfundener Text.</p></LegalPage>' }),
    line: 'LegalPage.text',
  },
  {
    name: 'versteckter Text (template)',
    files: index({ body: '<LegalPage title="Impressum"><template><p>Erfundener Text.</p></template></LegalPage>' }),
    line: 'LegalPage.text',
  },
  {
    name: 'fehlende Pflichtangabe',
    files: index({ body: '<LegalPage><p>Text.</p></LegalPage>' }),
    line: 'LegalPage.title',
  },
  {
    name: 'ungültige optionale Angabe',
    files: index({ body: '<LegalPage title="Impressum" updated=""><p>Text.</p></LegalPage>' }),
    line: 'LegalPage.updated',
  },
  {
    name: 'ungültige Theme-Angabe',
    files: index({}),
    options: { theme: { ...theme, colors: { ...(theme['colors'] as Data), accent: 'blau' } } },
    line: 'theme.colors.accent',
  },
  {
    name: 'fehlende Theme-Angabe',
    files: index({}),
    options: { theme: { ...theme, spacing: { section: '4rem' } } },
    line: 'theme.spacing.gap',
  },
];

describe('AK-4 Build bricht bei fehlender oder ungültiger Angabe ab', () => {
  it.each(failures)('AK-4 $name ($line): kein Build, keine Seite, Meldung nennt Bauteil und Angabe', async (c) => {
    await withBuild(c.options ?? { theme }, c.files, async (site) => {
      const output = stripVTControlCharacters(site.output);
      expect(site.ok, output).toBe(false);
      expect(output).toContain(`site-kit: ${c.line}: `);
      expect(await site.built('index.html')).toBeUndefined();
    });
  });
});

const siteFiles: Record<string, string> = {
  'src/pages/index.astro': page(),
  'src/pages/impressum.astro': page({ body: legalBody }),
  'public/_headers': CUSTOM_HEADERS,
};

describe('AK-14 Sperre für Suchmaschinen', () => {
  it.each([
    { name: 'ohne live', options: { theme } },
    { name: 'mit live: false', options: { theme, live: false } },
  ])('AK-14 $name: jede Seite hat noindex, _headers sperrt /*, eigene Header bleiben, keine robots.txt', async (c) => {
    await withBuild(c.options, siteFiles, async (site) => {
      expect(site.ok, stripVTControlCharacters(site.output)).toBe(true);
      for (const file of PAGES) {
        expect(robotsDirectives((await site.built(file)) ?? ''), file).toEqual(['noindex']);
      }
      const headers = (await site.built('_headers')) ?? '';
      expect(headersFor(headers, '/*')).toContain('X-Robots-Tag: noindex');
      expect(headersFor(headers, '/_astro/*')).toContain(CUSTOM_HEADER_LINE);
      expect(await site.built('robots.txt')).toBeUndefined();
    });
  });

  it('AK-14 mit live: true: weder noindex noch X-Robots-Tag, eigene Header bleiben, robots.txt sperrt nichts', async () => {
    await withBuild({ theme, live: true }, siteFiles, async (site) => {
      expect(site.ok, stripVTControlCharacters(site.output)).toBe(true);
      for (const file of PAGES) {
        const html = await site.built(file);
        expect(html, file).toBeDefined();
        expect(robotsDirectives(html ?? ''), file).toEqual([]);
      }
      const headers = (await site.built('_headers')) ?? '';
      expect(headers).not.toContain('X-Robots-Tag');
      expect(headersFor(headers, '/_astro/*')).toContain(CUSTOM_HEADER_LINE);
      const robots = await site.built('robots.txt');
      expect(robots).toBeDefined();
      const blocking = (robots ?? '')
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter((line) => line.toLowerCase().startsWith('disallow:') && line.slice('disallow:'.length).trim() !== '');
      expect(blocking).toEqual([]);
    });
  });
});

describe('AK-3 theme.css aus den Theme-Angaben', () => {
  it('AK-3 /theme.css setzt alle Theme-Variablen auf :root', async () => {
    const expected: Record<string, string> = {
      '--kit-color-background': '#ffffff',
      '--kit-color-surface': '#f4f1ea',
      '--kit-color-text': '#1a1a1a',
      '--kit-color-text-muted': '#555555',
      '--kit-color-accent': '#0b5fff',
      '--kit-color-on-accent': '#ffffff',
      '--kit-color-border': '#cccccc',
      '--kit-font-heading': 'Georgia, serif',
      '--kit-font-body': 'system-ui, sans-serif',
      '--kit-space-section': '4rem',
      '--kit-space-gap': '16px',
      '--kit-radius': '0.5rem',
    };
    await withBuild({ theme }, index({}), async (site) => {
      const css = (await site.built('theme.css')) ?? '';
      const root = /:root\s*\{([^}]*)\}/.exec(css)?.[1] ?? '';
      for (const [name, value] of Object.entries(expected)) {
        const declaration = root.split(';').find((part) => part.trim().startsWith(`${name}:`)) ?? '';
        const actual = declaration.slice(declaration.indexOf(':') + 1).trim();
        const comparable = name.startsWith('--kit-color-') ? actual.toLowerCase() : actual;
        expect(comparable, name).toBe(value);
      }
    });
  });
});
