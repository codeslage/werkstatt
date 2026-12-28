import { describe, expect, it } from 'vitest';
import { parseProps } from '@codeslage/site-kit/schema';
import { buildSite } from './helpers/build-site.ts';

// Abnahmetests für AK-4 (PR-02): Hero, Services, Gallery und Occasions lehnen fehlende
// und ungültige Angaben ab, sowohl über parseProps als auch im echten Build.

type Component = 'Hero' | 'Services' | 'Gallery' | 'Occasions';
type Case = [Component, string, unknown];

const IMAGE = { src: '/bilder/card.jpg', alt: 'Karte mit Wellen' };

const hero = (extra: object = {}): object => ({ title: 'Papier mit Muster', ...extra });
const services = (extra: object = {}): object => ({ title: 'Unser Angebot', items: [{ title: 'Karten' }], ...extra });
const gallery = (extra: object = {}): object => ({ images: [IMAGE], ...extra });
const occasions = (extra: object = {}): object => ({ items: ['Geburtstag'], ...extra });

const MINIMAL: Record<Component, object> = {
  Hero: hero(),
  Services: services(),
  Gallery: gallery(),
  Occasions: occasions(),
};

const FULL: Record<Component, object> = {
  Hero: hero({
    text: 'Karten und Hefte aus eigener Werkstatt.',
    image: { src: '/bilder/header.jpg', alt: 'Bunt bedruckte Karten' },
    action: { label: 'Angebot ansehen', href: '#angebot' },
    id: 'start',
  }),
  Services: services({
    id: 'angebot',
    items: [
      { title: 'Karten', text: 'Gefaltet.', price: 'ab 4 €', duration: '3 Tage', image: IMAGE },
      { title: 'Beratung' },
    ],
  }),
  Gallery: gallery({
    title: 'Aus der Werkstatt',
    id: 'galerie-2',
    images: [
      { ...IMAGE, caption: 'Punkte in zwei Farben' },
      { src: '/bilder/heft.jpg', alt: 'Heft mit Punkten' },
    ],
  }),
  Occasions: occasions({
    title: 'Passt zu',
    intro: 'Für viele Anlässe.',
    id: 'occasions',
    items: ['Geburtstag', 'Einzug'],
  }),
};

const MISSING_REQUIRED: Case[] = [
  ['Hero', 'title', {}],
  ['Hero', 'image.alt', hero({ image: { src: '/bilder/header.jpg' } })],
  ['Hero', 'action.href', hero({ action: { label: 'Angebot ansehen' } })],
  ['Services', 'title', { items: [{ title: 'Karten' }] }],
  ['Services', 'items', { title: 'Unser Angebot' }],
  ['Services', 'items.0.title', services({ items: [{ price: 'ab 4 €' }] })],
  ['Services', 'items.0.image.src', services({ items: [{ title: 'Karten', image: { alt: 'Karte' } }] })],
  ['Gallery', 'images', {}],
  ['Gallery', 'images.0.alt', gallery({ images: [{ src: '/bilder/card.jpg' }] })],
  ['Gallery', 'images.0.src', gallery({ images: [{ alt: 'Karte' }] })],
  ['Occasions', 'items', {}],
];

const INVALID_REQUIRED: Case[] = [
  ['Hero', 'title', hero({ title: '' })],
  ['Hero', 'title', hero({ title: 42 })],
  ['Services', 'title', services({ title: '' })],
  ['Services', 'items', services({ items: [] })],
  ['Services', 'items', services({ items: 'Karten' })],
  ['Services', 'items.1.title', services({ items: [{ title: 'Karten' }, { title: '' }] })],
  ['Gallery', 'images', gallery({ images: [] })],
  ['Gallery', 'images.0.src', gallery({ images: [{ src: 'https://fremd.example/karte.jpg', alt: 'Karte' }] })],
  ['Gallery', 'images.0.src', gallery({ images: [{ src: '//fremd.example/card.jpg', alt: 'Karte' }] })],
  ['Gallery', 'images.0.alt', gallery({ images: [{ src: '/bilder/card.jpg', alt: '' }] })],
  ['Occasions', 'items', occasions({ items: [] })],
  ['Occasions', 'items.1', occasions({ items: ['Geburtstag', ''] })],
  ['Occasions', 'items.0', occasions({ items: [42] })],
];

const INVALID_OPTIONAL: Case[] = [
  ['Hero', 'text', hero({ text: '' })],
  ['Hero', 'image.src', hero({ image: { src: 'https://fremd.example/kopf.jpg', alt: 'Karten' } })],
  ['Hero', 'image.alt', hero({ image: { src: '/bilder/header.jpg', alt: '' } })],
  ['Hero', 'action.href', hero({ action: { label: 'Angebot ansehen', href: 'javascript:alert(1)' } })],
  ['Hero', 'action.label', hero({ action: { label: '', href: '#angebot' } })],
  ['Hero', 'id', hero({ id: 'Start' })],
  ['Hero', 'id', hero({ id: '1start' })],
  ['Hero', 'id', hero({ id: 'start_seite' })],
  ['Hero', 'id', hero({ id: '' })],
  ['Services', 'id', services({ id: '-angebot' })],
  ['Services', 'items.0.text', services({ items: [{ title: 'Karten', text: '' }] })],
  ['Services', 'items.0.price', services({ items: [{ title: 'Karten', price: '' }] })],
  ['Services', 'items.0.duration', services({ items: [{ title: 'Karten', duration: 3 }] })],
  [
    'Services',
    'items.0.image.src',
    services({ items: [{ title: 'Karten', image: { ...IMAGE, src: '//fremd.example/k.jpg' } }] }),
  ],
  ['Gallery', 'title', gallery({ title: '' })],
  ['Gallery', 'id', gallery({ id: 'gallery images' })],
  ['Gallery', 'images.0.caption', gallery({ images: [{ ...IMAGE, caption: '' }] })],
  ['Occasions', 'title', occasions({ title: '' })],
  ['Occasions', 'intro', occasions({ intro: '' })],
  ['Occasions', 'id', occasions({ id: 'Anlaesse' })],
  // vom Kit belegt: id des Hauptinhalts und alles mit kit- am Anfang
  ['Hero', 'id', hero({ id: 'inhalt' })],
  ['Services', 'id', services({ id: 'kit-menu' })],
];

// ähnlich wie die vom Kit belegten ids, aber nicht belegt
const LOOKALIKE_IDS = ['inhalte', 'inhalt-2', 'mein-inhalt', 'kit', 'kitmenu', 'mein-kit-menu'];

// Pfad mit bekanntem Namen, Beispielobjekt mit fremdem Namen, ein Name, der in der Meldung als erlaubt stehen muss
const UNKNOWN_NESTED: [string, unknown, string][] = [
  ['Services.items.0', services({ items: [{ title: 'Karten', xGeheim: 'a' }] }), 'title'],
  ['Hero.action', hero({ action: { label: 'Angebot ansehen', href: '#angebot', xGeheim: 'a' } }), 'href'],
  ['Hero.image', hero({ image: { ...IMAGE, xGeheim: 'a' } }), 'alt'],
  ['Gallery.images.0', gallery({ images: [{ ...IMAGE, xGeheim: 'a' }] }), 'caption'],
];

const UNKNOWN_TOP: [Component, unknown, string][] = [
  ['Hero', hero({ xGeheim: 'a' }), 'title'],
  ['Services', services({ xGeheim: 'a' }), 'items'],
  ['Gallery', gallery({ xGeheim: 'a' }), 'images'],
  ['Occasions', occasions({ xGeheim: 'a' }), 'intro'],
];

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function errorOf(component: Component, props: unknown): string {
  try {
    parseProps(component, props);
  } catch (error) {
    if (error instanceof Error) return error.message;
    throw error;
  }
  throw new Error(`parseProps hat für ${component} keinen Fehler geworfen`);
}

// Eine Zeile je Fehler: "site-kit: <Bauteil>.<Angabe>: <Grund>"
function lineFor(path: string): RegExp {
  return new RegExp(`^site-kit: ${escapeRegExp(path)}: \\S`, 'm');
}

describe('AK-4: parseProps für gültige Angaben', () => {
  it.each(Object.entries(MINIMAL))('AK-4: %s nimmt nur Pflichtangaben an', (component, props) => {
    expect(parseProps(component as Component, props)).toEqual(props);
  });

  it.each(Object.entries(FULL))('AK-4: %s nimmt alle Angaben an', (component, props) => {
    expect(parseProps(component as Component, props)).toEqual(props);
  });

  it.each(LOOKALIKE_IDS)('AK-4: id %s ist gültig, obwohl sie einer belegten id ähnelt', (id) => {
    const props = hero({ id });
    expect(parseProps('Hero', props)).toEqual(props);
  });
});

describe('AK-4: parseProps lehnt fehlende und ungültige Angaben ab', () => {
  it.each(MISSING_REQUIRED)('AK-4: %s.%s fehlt (Pflicht)', (component, path, props) => {
    expect(errorOf(component, props)).toMatch(lineFor(`${component}.${path}`));
  });

  it.each(INVALID_REQUIRED)('AK-4: %s.%s ist ungültig (Pflicht)', (component, path, props) => {
    expect(errorOf(component, props)).toMatch(lineFor(`${component}.${path}`));
  });

  it.each(INVALID_OPTIONAL)('AK-4: %s.%s ist ungültig (optional)', (component, path, props) => {
    expect(errorOf(component, props)).toMatch(lineFor(`${component}.${path}`));
  });

  it('AK-4: mehrere Fehler stehen je in einer eigenen Zeile', () => {
    const message = errorOf('Hero', { title: '', text: '' });
    expect(message).toMatch(lineFor('Hero.title'));
    expect(message).toMatch(lineFor('Hero.text'));
  });
});

describe('AK-4: parseProps bei unbekannten Angaben und ohne Werte in der Meldung', () => {
  it.each(UNKNOWN_NESTED)('AK-4: unbekannte Angabe unter %s', (path, props, allowed) => {
    const message = errorOf(path.split('.')[0] as Component, props);
    expect(message).toMatch(
      new RegExp(`^site-kit: ${escapeRegExp(path)}: unbekannte Angabe, erlaubt sind .*\\b${allowed}\\b`, 'm'),
    );
    expect(message).not.toContain('xGeheim');
  });

  it.each(UNKNOWN_TOP)('AK-4: unbekannte Angabe direkt in %s', (component, props, allowed) => {
    const message = errorOf(component, props);
    expect(message).toMatch(
      new RegExp(`^site-kit: ${component}\\b.*unbekannte Angabe, erlaubt sind .*\\b${allowed}\\b`, 'm'),
    );
    expect(message).not.toContain('xGeheim');
  });

  it('AK-4: eingegebene Werte stehen nicht in der Meldung', () => {
    const idMessage = errorOf('Hero', hero({ id: 'GEHEIM-Start' }));
    expect(idMessage).toMatch(lineFor('Hero.id'));
    expect(idMessage).not.toContain('GEHEIM');

    const hrefMessage = errorOf('Hero', hero({ action: { label: 'Los', href: 'javascript:geheimwert()' } }));
    expect(hrefMessage).toMatch(lineFor('Hero.action.href'));
    expect(hrefMessage).not.toContain('geheimwert');

    const srcMessage = errorOf('Gallery', gallery({ images: [{ src: 'https://geheim.example/x.jpg', alt: 'X' }] }));
    expect(srcMessage).toMatch(lineFor('Gallery.images.0.src'));
    expect(srcMessage).not.toContain('geheim.example');
  });
});

// ---------- echter Build ----------

const THEME = {
  colors: {
    background: '#ffffff',
    surface: '#f4f4f4',
    text: '#1a1a1a',
    textMuted: '#555555',
    accent: '#0a5c8a',
    onAccent: '#ffffff',
    border: '#cccccc',
  },
  fonts: { heading: 'Georgia, serif', body: 'system-ui, sans-serif' },
  spacing: { section: '4rem', gap: '1rem' },
  radius: '0.5rem',
};

const SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="30"><rect width="40" height="30" fill="#0a5c8a"/></svg>';

function page(body: string): string {
  return [
    '---',
    "import SiteLayout from '@codeslage/site-kit/SiteLayout.astro';",
    "import Hero from '@codeslage/site-kit/Hero.astro';",
    "import Services from '@codeslage/site-kit/Services.astro';",
    "import Gallery from '@codeslage/site-kit/Gallery.astro';",
    "import Occasions from '@codeslage/site-kit/Occasions.astro';",
    '---',
    '<SiteLayout title="Test" description="Testseite" siteName="Testladen" skipLabel="Zum Inhalt">',
    body,
    '</SiteLayout>',
    '',
  ].join('\n');
}

const VALID_BODY = [
  `<Hero title="Papier mit Muster" text="Bunte Karten." image={{ src: '/bild.svg', alt: 'Bild im Kopf' }} action={{ label: 'Angebot ansehen', href: '#angebot' }} />`,
  `<Services id="angebot" title="Unser Angebot" items={[{ title: 'Karten', price: 'ab 4 €', duration: '3 Tage', image: { src: '/bild.svg', alt: 'Bild Karte' } }]} />`,
  `<Gallery title="Aus der Werkstatt" images={[{ src: '/bild.svg', alt: 'Bild Galerie', caption: 'Unterschrift' }]} />`,
  `<Occasions title="Passt zu" intro="Für viele Anlässe." items={['Geburtstag']} />`,
].join('\n');

// Je Bauteil eine ungültige Angabe; Hero prüft einen fremden Bildpfad.
const INVALID_BUILDS: [Component, string, string][] = [
  ['Hero', 'image.src', `<Hero title="Titel" image={{ src: 'https://fremd.example/bild.svg', alt: 'Bild' }} />`],
  ['Services', 'items.0.price', `<Services title="Angebot" items={[{ title: 'Karten', price: '' }]} />`],
  ['Gallery', 'images.0.alt', `<Gallery images={[{ src: '/bild.svg' }]} />`],
  ['Occasions', 'items', `<Occasions items={[]} />`],
];

describe('AK-4: Build mit den Bauteilen', () => {
  it.each(INVALID_BUILDS)(
    'AK-4: Build bricht bei ungültigem %s.%s ab',
    { timeout: 60_000 },
    async (component, path, body) => {
      const site = await buildSite({
        options: { theme: THEME },
        files: { 'src/pages/index.astro': page(body), 'public/bild.svg': SVG },
      });
      try {
        expect(site.ok).toBe(false);
        expect(site.output).toContain(`site-kit: ${component}.${path}:`);
        expect(await site.built('index.html')).toBeUndefined();
      } finally {
        await site.cleanup();
      }
    },
  );

  it('AK-4: gültige Angaben ergeben eine Seite mit allen vier Bauteilen', { timeout: 60_000 }, async () => {
    const site = await buildSite({
      options: { theme: THEME },
      files: { 'src/pages/index.astro': page(VALID_BODY), 'public/bild.svg': SVG },
    });
    try {
      expect(site.ok, site.output).toBe(true);
      const html = (await site.built('index.html')) ?? '';
      for (const name of ['hero', 'services', 'gallery', 'occasions']) expect(html).toContain(`data-kit="${name}"`);
      expect(html).toMatch(/<h1[^>]*>\s*Papier mit Muster\s*<\/h1>/);
      expect(html).toContain('id="angebot"');
      expect(html).toContain('alt="Bild Galerie"');
    } finally {
      await site.cleanup();
    }
  });
});
