import { describe, expect, it } from 'vitest';
import { buildSite } from './helpers/build-site.ts';

// AK-2: Das Kit bringt keine eigenen Texte mit. Jeder gelieferte Text trägt eine Marke „§n“;
// im Ergebnis darf nach Entfernen aller gelieferten Texte kein Buchstabe und keine Ziffer übrig bleiben.

const THEME = {
  colors: {
    background: '#ffffff',
    surface: '#f4f4f4',
    text: '#1a1a1a',
    textMuted: '#4a4a4a',
    accent: '#1a4f8b',
    onAccent: '#ffffff',
    border: '#8a8a8a',
  },
  fonts: { heading: 'Georgia, serif', body: 'system-ui, sans-serif' },
  spacing: { section: '4rem', gap: '1rem' },
  radius: '0.5rem',
};

const SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"><rect width="400" height="300" fill="#1a4f8b"/></svg>';

const image = (name: string, alt: string): { src: string; alt: string } => ({ src: `/images/${name}.svg`, alt });

const DATA = {
  layout: {
    title: '§1 Seite',
    description: '§2 Inhalt',
    siteName: '§3 Laden',
    skipLabel: '§4 Sprung',
    image: '/images/og.svg',
  },
  header: {
    name: '§5 Name',
    menuLabel: '§6 Menu',
    links: [
      { label: '§7 Start', href: '/' },
      { label: '§8 Kontakt', href: '#contact' },
    ],
    logo: image('logo', '§9 Logo'),
  },
  footer: {
    name: '§10 Name',
    legalLinks: [{ label: '§11 Impressum', href: '/legal/' }],
    links: [{ label: '§12 Profil', href: 'https://beispiel.example/profil' }],
    logo: image('logo', '§13 Logo'),
  },
  hero: {
    id: 'hero',
    title: '§14 Titel',
    text: '§15 Text',
    image: image('hero', '§16 Bild'),
    action: { label: '§17 Aktion', href: '#services' },
  },
  services: {
    id: 'services',
    title: '§18 Angebot',
    items: [
      {
        title: '§19 Karten',
        text: '§20 Text',
        price: '§21 ab 4 €',
        duration: '§22 3 Tage',
        image: image('card', '§23 Karte'),
      },
    ],
  },
  gallery: { id: 'gallery', title: '§24 Galerie', images: [{ ...image('book', '§25 Heft'), caption: '§26 Punkte' }] },
  occasions: { id: 'occasions', title: '§27 Anlass', intro: '§28 Intro', items: ['§29 Geburtstag'] },
  steps: { id: 'steps', title: '§30 Ablauf', intro: '§31 Intro', items: [{ title: '§32 Anfragen', text: '§33 Text' }] },
  about: { id: 'about', title: '§34 Wir', paragraphs: ['§35 Absatz'], image: image('table', '§36 Tisch') },
  faq: {
    id: 'faq',
    title: '§37 Fragen',
    intro: '§38 Intro',
    items: [{ question: '§39 Frage', answer: '§40 Antwort' }],
  },
  contact: {
    id: 'contact',
    title: '§41 Kontakt',
    intro: '§42 Intro',
    phone: { label: '§43 030 23125 001', href: 'tel:+493023125001' },
    mail: { label: '§44 hallo@example.com', href: 'mailto:hallo@example.com' },
    links: [{ label: '§45 Profil', href: 'https://beispiel.example/profil' }],
  },
  legal: { title: '§46 Rechtliches', updated: '§47 Stand' },
  legalText: '§48 Text',
};

// Texte, die nur im Kopf der Seite stehen und nicht sichtbar sein müssen
const HEAD_ONLY = new Set([DATA.layout.description, DATA.layout.siteName]);

const COMPONENTS = [
  'SiteLayout',
  'SiteHeader',
  'SiteFooter',
  'LegalPage',
  'Hero',
  'Services',
  'Gallery',
  'Occasions',
  'Steps',
  'About',
  'Faq',
  'Contact',
];

const PAGE = [
  '---',
  ...COMPONENTS.map((name) => `import ${name} from '@codeslage/site-kit/${name}.astro';`),
  `const d = ${JSON.stringify(DATA)};`,
  '---',
  '<SiteLayout {...d.layout}>',
  '  <SiteHeader slot="header" {...d.header} />',
  '  <Hero {...d.hero} />',
  '  <Services {...d.services} />',
  '  <Gallery {...d.gallery} />',
  '  <Occasions {...d.occasions} />',
  '  <Steps {...d.steps} />',
  '  <About {...d.about} />',
  '  <Faq {...d.faq} />',
  '  <Contact {...d.contact} />',
  '  <LegalPage {...d.legal}><p>{d.legalText}</p></LegalPage>',
  '  <SiteFooter slot="footer" {...d.footer} />',
  '</SiteLayout>',
].join('\n');

const NAMED_ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  sect: '§',
  euro: '€',
};

function decode(text: string): string {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, entity: string) => {
    if (entity.startsWith('#x') || entity.startsWith('#X')) return String.fromCodePoint(parseInt(entity.slice(2), 16));
    if (entity.startsWith('#')) return String.fromCodePoint(parseInt(entity.slice(1), 10));
    return NAMED_ENTITIES[entity.toLowerCase()] ?? match;
  });
}

function normalize(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

function collectTexts(value: unknown): string[] {
  if (typeof value === 'string') return value.includes('§') ? [normalize(value)] : [];
  if (Array.isArray(value)) return value.flatMap(collectTexts);
  if (value !== null && typeof value === 'object') return Object.values(value).flatMap(collectTexts);
  return [];
}

function textNodes(html: string): string[] {
  const visible = html.replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style|template)\b[\s\S]*?<\/\1>/gi, '');
  return visible
    .split(/<[^>]*>/)
    .map((text) => normalize(decode(text)))
    .filter((text) => text !== '');
}

function labelAttributes(html: string): string[] {
  const pattern = /\s(?:alt|aria-label|title)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;
  return [...html.matchAll(pattern)].map((match) => normalize(decode(match[1] ?? match[2] ?? '')));
}

// Gibt den Rest zurück, wenn nach Entfernen aller gelieferten Texte noch Buchstaben oder Ziffern übrig sind
function fixedRest(text: string, inputs: string[]): string | undefined {
  const rest = inputs.reduce((current, input) => current.split(input).join(' '), text);
  return /[\p{L}\p{N}]/u.test(rest) ? normalize(rest) : undefined;
}

describe('AK-2: keine festen Texte im Kit', () => {
  it('AK-2: Seite mit allen Bauteilen und allen Angaben enthält nur gelieferte Texte', async () => {
    const files: Record<string, string> = { 'src/pages/index.astro': PAGE };
    for (const name of ['og', 'logo', 'hero', 'card', 'book', 'table']) files[`public/images/${name}.svg`] = SVG;
    const site = await buildSite({ options: { theme: THEME }, files });
    try {
      expect(site.ok, site.output).toBe(true);
      const html = (await site.built('index.html')) ?? '';
      expect(html).not.toBe('');
      const inputs = collectTexts(DATA).sort((a, b) => b.length - a.length);
      const found = [...textNodes(html), ...labelAttributes(html)];
      const fixed = found.map((text) => fixedRest(text, inputs)).filter((rest) => rest !== undefined);
      expect(fixed).toEqual([]);
      // Gegenprobe: die gelieferten Texte kommen wirklich an
      const joined = found.join('\n');
      const missing = inputs.filter((input) => !HEAD_ONLY.has(input) && !joined.includes(input));
      expect(missing).toEqual([]);
    } finally {
      await site.cleanup();
    }
  }, 60_000);
});
