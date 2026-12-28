// Abnahmetests für AK-4 am Schema: Fehlt eine Pflichtangabe oder ist eine gelieferte Angabe ungültig (auch eine
// optionale), wirft das Schema einen Error. Die Meldung nennt Bauteil und Angabe, aber nie den eingegebenen Wert.
import { describe, expect, it } from 'vitest';
import { parseProps, parseTheme } from '@codeslage/site-kit/schema';

type Data = Record<string, unknown>;
type Component = 'SiteLayout' | 'SiteHeader' | 'SiteFooter' | 'LegalPage';

interface PropsCase {
  component: Component;
  base: Data;
  path: string;
  value?: unknown;
}

// Markiert in `changed`, dass die Angabe entfernt statt ersetzt wird
const REMOVE = Symbol('remove');
// Jede Zeile der Meldung: site-kit: <Bauteil oder theme>.<Angabe>: <Grund>
const LINE_FORMAT = /^site-kit: [A-Za-z]+(\.\w+)*: \S/;
const SECRET = 'geheim-4711';
// Fremder Name für unbekannte Angaben; darf in keiner Meldung stehen
const FOREIGN = 'zusatzfeld';
const THEME_COLOR_NAMES = ['background', 'surface', 'text', 'textMuted', 'accent', 'onAccent', 'border'];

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
const legal: Data = { title: 'Impressum' };
const logo = { src: '/logo.svg', alt: 'Logo Testladen' };
const fullLayout: Data = { ...layout, image: '/og.png' };
const fullHeader: Data = { ...header, logo };
const fullFooter: Data = { ...footer, links: [{ label: 'Kontakt', href: 'mailto:info@example.com' }], logo };
const fullLegal: Data = { ...legal, updated: 'Stand: 1. Dezember 2026' };

function changed(base: Data, path: string, value: unknown): Data {
  const copy = structuredClone(base);
  const keys = path.split('.');
  const last = keys.pop() ?? '';
  let target: Data = copy;
  for (const key of keys) target = target[key] as Data;
  if (value === REMOVE) Reflect.deleteProperty(target, last);
  else target[last] = value;
  return copy;
}

function failureLines(run: () => unknown): string[] {
  let failure: unknown;
  try {
    run();
  } catch (error) {
    failure = error;
  }
  expect(failure).toBeInstanceOf(Error);
  return (failure as Error).message.trim().split('\n');
}

function expectFailure(run: () => unknown, prefix: string): string[] {
  const lines = failureLines(run);
  expect(
    lines.some((line) => line.startsWith(prefix)),
    lines.join('\n'),
  ).toBe(true);
  for (const line of lines) expect(line).toMatch(LINE_FORMAT);
  return lines;
}

function props(component: Component, data: Data): unknown {
  return parseProps(component, data);
}

// Unbekannte Angabe: eine Zeile nennt den bekannten Pfad und mindestens einen dort erlaubten Namen,
// die Meldung nennt weder den fremden Namen noch seinen Wert
function expectUnknownRejected(run: () => unknown, known: string, allowed: string[]): void {
  const prefix = `site-kit: ${known}: `;
  const lines = expectFailure(run, prefix);
  const named = lines.some(
    (line) => line.startsWith(prefix) && allowed.some((name) => line.slice(prefix.length).includes(name)),
  );
  expect(named, lines.join('\n')).toBe(true);
  const message = lines.join('\n');
  expect(message).not.toContain(FOREIGN);
  expect(message).not.toContain(SECRET);
}

describe('AK-4 parseTheme', () => {
  it('AK-4 gültiges Theme wird geprüft zurückgegeben', () => {
    expect(parseTheme(theme)).toEqual(theme);
  });

  it.each(['0', '12px', '0.25rem'])('AK-4 radius %s ist gültig', (radius) => {
    expect(parseTheme(changed(theme, 'radius', radius))).toEqual(changed(theme, 'radius', radius));
  });

  it.each(['colors.accent', 'colors.textMuted', 'colors.onAccent', 'fonts.heading', 'spacing.gap', 'radius'])(
    'AK-4 fehlende Theme-Angabe %s wird abgelehnt',
    (path) => {
      expectFailure(() => parseTheme(changed(theme, path, REMOVE)), `site-kit: theme.${path}: `);
    },
  );

  it.each([
    { path: 'colors.accent', value: '#abc' },
    { path: 'colors.accent', value: 'blau' },
    { path: 'colors.background', value: '#12345g' },
    { path: 'colors.border', value: '1a2b3c' },
    { path: 'fonts.body', value: '' },
    { path: 'spacing.section', value: '4' },
    { path: 'spacing.section', value: '4em' },
    { path: 'spacing.gap', value: '' },
    { path: 'radius', value: '50%' },
  ])('AK-4 ungültige Theme-Angabe $path = "$value" wird abgelehnt', ({ path, value }) => {
    expectFailure(() => parseTheme(changed(theme, path, value)), `site-kit: theme.${path}: `);
  });

  it('AK-4 unbekannte Theme-Angabe wird abgelehnt, die Meldung nennt nur Pfad und erlaubte Namen', () => {
    expectUnknownRejected(
      () => parseTheme(changed(theme, `colors.${FOREIGN}`, SECRET)),
      'theme.colors',
      THEME_COLOR_NAMES,
    );
  });

  it('AK-4 mehrere Fehler im Theme ergeben je eine Zeile, ohne eingegebene Werte', () => {
    const broken = changed(changed(theme, 'colors.accent', `#${SECRET}`), 'fonts.body', '');
    const lines = expectFailure(() => parseTheme(broken), 'site-kit: theme.colors.accent: ');
    expect(lines.some((line) => line.startsWith('site-kit: theme.fonts.body: '))).toBe(true);
    expect(lines.join('\n')).not.toContain(SECRET);
  });
});

describe('AK-4 parseProps mit gültigen Angaben', () => {
  it.each([
    { component: 'SiteLayout', data: layout },
    { component: 'SiteLayout', data: fullLayout },
    { component: 'SiteHeader', data: header },
    { component: 'SiteHeader', data: fullHeader },
    { component: 'SiteFooter', data: footer },
    { component: 'SiteFooter', data: fullFooter },
  ] satisfies { component: Component; data: Data }[])('AK-4 $component mit gültigen Angaben wird angenommen', (c) => {
    expect(props(c.component, c.data)).toEqual(c.data);
  });
});

const missingRequired: PropsCase[] = [
  { component: 'SiteLayout', base: layout, path: 'title' },
  { component: 'SiteLayout', base: layout, path: 'description' },
  { component: 'SiteLayout', base: layout, path: 'siteName' },
  { component: 'SiteLayout', base: layout, path: 'skipLabel' },
  { component: 'SiteHeader', base: header, path: 'name' },
  { component: 'SiteHeader', base: header, path: 'links' },
  { component: 'SiteHeader', base: header, path: 'menuLabel' },
  { component: 'SiteHeader', base: header, path: 'links.0.href' },
  { component: 'SiteFooter', base: footer, path: 'name' },
  { component: 'SiteFooter', base: footer, path: 'legalLinks' },
  { component: 'SiteFooter', base: footer, path: 'legalLinks.0.label' },
  { component: 'LegalPage', base: legal, path: 'title' },
];

const invalidRequired: PropsCase[] = [
  { component: 'SiteLayout', base: layout, path: 'title', value: '' },
  { component: 'SiteLayout', base: layout, path: 'title', value: 42 },
  { component: 'SiteLayout', base: layout, path: 'skipLabel', value: '' },
  { component: 'SiteHeader', base: header, path: 'links', value: [] },
  { component: 'SiteHeader', base: header, path: 'links', value: 'Start' },
  { component: 'SiteHeader', base: header, path: 'links.0.label', value: '' },
  { component: 'SiteHeader', base: header, path: 'menuLabel', value: '' },
  { component: 'SiteFooter', base: footer, path: 'legalLinks', value: [] },
  { component: 'SiteFooter', base: footer, path: 'legalLinks.0.href', value: 'javascript:alert(1)' },
  { component: 'LegalPage', base: legal, path: 'title', value: '' },
];

const invalidOptional: PropsCase[] = [
  { component: 'SiteLayout', base: fullLayout, path: 'image', value: '' },
  { component: 'SiteLayout', base: fullLayout, path: 'image', value: 'https://fremd.example/bild.png' },
  { component: 'SiteLayout', base: fullLayout, path: 'image', value: '//fremd.example/bild.png' },
  { component: 'SiteHeader', base: fullHeader, path: 'logo.alt', value: '' },
  { component: 'SiteHeader', base: fullHeader, path: 'logo.src', value: '' },
  { component: 'SiteFooter', base: fullFooter, path: 'links', value: [] },
  { component: 'SiteFooter', base: fullFooter, path: 'links.0.href', value: 'http://beispiel.example/' },
  { component: 'SiteFooter', base: fullFooter, path: 'logo.alt', value: '' },
  { component: 'LegalPage', base: fullLegal, path: 'updated', value: '' },
];

describe('AK-4 parseProps mit fehlenden oder ungültigen Angaben', () => {
  it.each(missingRequired)('AK-4 fehlende Pflichtangabe $component.$path wird abgelehnt', (c) => {
    expectFailure(() => props(c.component, changed(c.base, c.path, REMOVE)), `site-kit: ${c.component}.${c.path}: `);
  });

  it.each(invalidRequired)('AK-4 ungültige Pflichtangabe $component.$path wird abgelehnt', (c) => {
    expectFailure(() => props(c.component, changed(c.base, c.path, c.value)), `site-kit: ${c.component}.${c.path}: `);
  });

  it.each(invalidOptional)('AK-4 ungültige optionale Angabe $component.$path wird abgelehnt', (c) => {
    expectFailure(() => props(c.component, changed(c.base, c.path, c.value)), `site-kit: ${c.component}.${c.path}: `);
  });

  it('AK-4 mehrere Fehler ergeben je eine Zeile', () => {
    const broken = changed(changed(header, 'name', REMOVE), 'menuLabel', REMOVE);
    const lines = expectFailure(() => props('SiteHeader', broken), 'site-kit: SiteHeader.name: ');
    expect(lines.some((line) => line.startsWith('site-kit: SiteHeader.menuLabel: '))).toBe(true);
    expect(lines.length).toBeGreaterThanOrEqual(2);
  });

  it('AK-4 die Meldung enthält keine eingegebenen Werte', () => {
    const broken = changed(changed(header, 'links.0.href', `javascript:alert("${SECRET}")`), 'menuLabel', 7);
    const lines = expectFailure(() => props('SiteHeader', broken), 'site-kit: SiteHeader.links.0.href: ');
    expect(lines.join('\n')).not.toContain(SECRET);
  });
});

describe('AK-4 erlaubte und verbotene Links', () => {
  it.each([
    'https://beispiel.example/seite',
    'mailto:info@example.com',
    'tel:+493012345678',
    '/',
    '/impressum/',
    '#inhalt',
  ])('AK-4 Link %s ist erlaubt', (href) => {
    const data = changed(header, 'links.0.href', href);
    expect(props('SiteHeader', data)).toEqual(data);
  });

  it.each([
    'http://beispiel.example/',
    '//beispiel.example/',
    'javascript:alert(1)',
    'data:text/html,hallo',
    'ftp://beispiel.example/',
    'impressum/',
    '',
  ])('AK-4 Link "%s" wird abgelehnt', (href) => {
    expectFailure(
      () => props('SiteHeader', changed(header, 'links.0.href', href)),
      'site-kit: SiteHeader.links.0.href: ',
    );
  });
});

describe('AK-4 parseProps mit unbekannten Angaben', () => {
  it.each([
    {
      component: 'SiteLayout',
      base: layout,
      path: FOREIGN,
      known: 'SiteLayout',
      allowed: ['title', 'description', 'siteName', 'skipLabel'],
    },
    {
      component: 'SiteHeader',
      base: header,
      path: FOREIGN,
      known: 'SiteHeader',
      allowed: ['name', 'links', 'menuLabel'],
    },
    {
      component: 'SiteHeader',
      base: header,
      path: `links.0.${FOREIGN}`,
      known: 'SiteHeader.links.0',
      allowed: ['label', 'href'],
    },
    {
      component: 'SiteFooter',
      base: fullFooter,
      path: `logo.${FOREIGN}`,
      known: 'SiteFooter.logo',
      allowed: ['src', 'alt'],
    },
    { component: 'LegalPage', base: legal, path: FOREIGN, known: 'LegalPage', allowed: ['title', 'text', 'updated'] },
  ] satisfies (PropsCase & { known: string; allowed: string[] })[])(
    'AK-4 unbekannte Angabe unter $known wird abgelehnt, die Meldung nennt nur Pfad und erlaubte Namen',
    (c) => {
      expectUnknownRejected(() => props(c.component, changed(c.base, c.path, SECRET)), c.known, c.allowed);
    },
  );
});
