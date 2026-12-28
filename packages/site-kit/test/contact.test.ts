import { describe, expect, it } from 'vitest';
import { parseProps } from '@codeslage/site-kit/schema';
import { buildSite } from './helpers/build-site.ts';

// AK-4: Prüfung der Angaben für Steps, About, Faq und Contact (Vertrag PR-03).

type Component = Parameters<typeof parseProps>[0];
type Props = Parameters<typeof parseProps>[1];

const NO_WAY = 'site-kit: Contact: braucht mindestens phone oder mail';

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

const PHONE = { label: '030 23125 000', href: 'tel:+493023125000' };
const MAIL = { label: 'hallo@example.com', href: 'mailto:hallo@example.com' };
const LINK = { label: 'Profil', href: 'https://beispiel.example/profil' };
const IMAGE = { src: '/images/table.jpg', alt: 'Tisch mit Papier' };

const VALID: [string, string, unknown][] = [
  ['Steps', 'minimal', { items: [{ title: 'Anfragen' }] }],
  [
    'Steps',
    'vollständig',
    {
      id: 'steps',
      title: 'So läuft es ab',
      intro: 'Drei Schritte',
      items: [{ title: 'Anfragen', text: 'Kurz schreiben' }, { title: 'Abholen' }],
    },
  ],
  ['About', 'minimal', { paragraphs: ['Ein Absatz'] }],
  ['About', 'vollständig', { id: 'about', title: 'Über uns', paragraphs: ['Eins', 'Zwei'], image: IMAGE }],
  ['Faq', 'minimal', { items: [{ question: 'Wie lange dauert es?', answer: 'Drei Tage' }] }],
  [
    'Faq',
    'vollständig',
    { id: 'faq', title: 'Fragen', intro: 'Kurz erklärt', items: [{ question: 'Frage?', answer: 'Antwort' }] },
  ],
  ['Contact', 'nur phone', { phone: PHONE }],
  ['Contact', 'nur mail', { mail: MAIL }],
  [
    'Contact',
    'vollständig',
    { id: 'contact', title: 'Kontakt', intro: 'So erreichen Sie uns', phone: PHONE, mail: MAIL, links: [LINK] },
  ],
];

// [Bauteil, Fall, Angaben, Pfad in der Meldung]
const INVALID: [string, string, unknown, string][] = [
  ['Steps', 'items fehlt', {}, 'Steps.items'],
  ['Steps', 'items leer', { items: [] }, 'Steps.items'],
  ['Steps', 'Schritt ohne title', { items: [{ text: 'Text' }] }, 'Steps.items.0.title'],
  ['Steps', 'Schritt mit leerem title', { items: [{ title: '' }] }, 'Steps.items.0.title'],
  ['Steps', 'Schritt mit Zahl als title', { items: [{ title: 5 }] }, 'Steps.items.0.title'],
  ['Steps', 'leerer text (optional)', { items: [{ title: 'A', text: '' }] }, 'Steps.items.0.text'],
  ['Steps', 'leerer title (optional)', { items: [{ title: 'A' }], title: '' }, 'Steps.title'],
  ['Steps', 'leeres intro (optional)', { items: [{ title: 'A' }], intro: '' }, 'Steps.intro'],
  ['Steps', 'id mit Großbuchstaben (optional)', { items: [{ title: 'A' }], id: 'Steps' }, 'Steps.id'],
  ['Steps', 'id mit Ziffer am Anfang (optional)', { items: [{ title: 'A' }], id: '1steps' }, 'Steps.id'],
  ['About', 'paragraphs fehlt', {}, 'About.paragraphs'],
  ['About', 'paragraphs leer', { paragraphs: [] }, 'About.paragraphs'],
  ['About', 'leerer Absatz', { paragraphs: [''] }, 'About.paragraphs.0'],
  ['About', 'zweiter Absatz leer', { paragraphs: ['Eins', ''] }, 'About.paragraphs.1'],
  ['About', 'Absatz keine Zeichenkette', { paragraphs: [{ text: 'Eins' }] }, 'About.paragraphs.0'],
  ['About', 'leerer title (optional)', { paragraphs: ['Eins'], title: '' }, 'About.title'],
  ['About', 'Bild ohne alt (optional)', { paragraphs: ['Eins'], image: { src: '/a.jpg' } }, 'About.image.alt'],
  [
    'About',
    'Bild mit leerem alt (optional)',
    { paragraphs: ['Eins'], image: { src: '/a.jpg', alt: '' } },
    'About.image.alt',
  ],
  ['About', 'Bild ohne src (optional)', { paragraphs: ['Eins'], image: { alt: 'Bild' } }, 'About.image.src'],
  ['About', 'id mit Leerzeichen (optional)', { paragraphs: ['Eins'], id: 'about us' }, 'About.id'],
  ['Faq', 'items fehlt', {}, 'Faq.items'],
  ['Faq', 'items leer', { items: [] }, 'Faq.items'],
  ['Faq', 'Frage ohne answer', { items: [{ question: 'Frage?' }] }, 'Faq.items.0.answer'],
  ['Faq', 'Frage ohne question', { items: [{ answer: 'Antwort' }] }, 'Faq.items.0.question'],
  ['Faq', 'leere question', { items: [{ question: '', answer: 'Antwort' }] }, 'Faq.items.0.question'],
  ['Faq', 'leere answer', { items: [{ question: 'Frage?', answer: '' }] }, 'Faq.items.0.answer'],
  ['Faq', 'leerer title (optional)', { items: [{ question: 'F?', answer: 'A' }], title: '' }, 'Faq.title'],
  ['Faq', 'leeres intro (optional)', { items: [{ question: 'F?', answer: 'A' }], intro: '' }, 'Faq.intro'],
  ['Faq', 'ungültige id (optional)', { items: [{ question: 'F?', answer: 'A' }], id: '-faq' }, 'Faq.id'],
  [
    'Contact',
    'phone mit mailto:',
    { phone: { label: 'Telefon', href: 'mailto:hallo@example.com' } },
    'Contact.phone.href',
  ],
  [
    'Contact',
    'phone mit https:',
    { phone: { label: 'Telefon', href: 'https://beispiel.example/' } },
    'Contact.phone.href',
  ],
  ['Contact', 'phone ohne href', { phone: { label: 'Telefon' } }, 'Contact.phone.href'],
  ['Contact', 'phone mit leerem label', { phone: { label: '', href: 'tel:+493023125000' } }, 'Contact.phone.label'],
  ['Contact', 'mail mit tel:', { mail: { label: 'Mail', href: 'tel:+493023125000' } }, 'Contact.mail.href'],
  ['Contact', 'mail mit https:', { mail: { label: 'Mail', href: 'https://beispiel.example/' } }, 'Contact.mail.href'],
  ['Contact', 'mail ohne label', { mail: { href: 'mailto:hallo@example.com' } }, 'Contact.mail.label'],
  ['Contact', 'links leer (optional)', { phone: PHONE, links: [] }, 'Contact.links'],
  [
    'Contact',
    'Link mit javascript:',
    { phone: PHONE, links: [{ label: 'X', href: 'javascript:void(0)' }] },
    'Contact.links.0.href',
  ],
  [
    'Contact',
    'Link mit //',
    { phone: PHONE, links: [{ label: 'X', href: '//cdn.example/x' }] },
    'Contact.links.0.href',
  ],
  ['Contact', 'Link mit leerem label', { phone: PHONE, links: [{ label: '', href: '/' }] }, 'Contact.links.0.label'],
  ['Contact', 'leerer title (optional)', { phone: PHONE, title: '' }, 'Contact.title'],
  ['Contact', 'leeres intro (optional)', { phone: PHONE, intro: '' }, 'Contact.intro'],
  ['Contact', 'ungültige id (optional)', { phone: PHONE, id: 'Contact' }, 'Contact.id'],
];

// [Bauteil, Angaben mit fremdem Namen, bekannter Pfad, dort erlaubte Namen]
const UNKNOWN: [string, unknown, string, string[]][] = [
  ['Steps', { items: [{ title: 'A' }], extraField: 'x' }, 'Steps', ['items', 'title', 'intro', 'id']],
  ['Steps', { items: [{ title: 'A', extraField: 'x' }] }, 'Steps.items.0', ['title', 'text']],
  ['About', { paragraphs: ['Eins'], extraField: 'x' }, 'About', ['paragraphs', 'title', 'image', 'id']],
  ['About', { paragraphs: ['Eins'], image: { ...IMAGE, extraField: 'x' } }, 'About.image', ['src', 'alt']],
  ['Faq', { items: [{ question: 'F?', answer: 'A', extraField: 'x' }] }, 'Faq.items.0', ['question', 'answer']],
  ['Contact', { phone: PHONE, extraField: 'x' }, 'Contact', ['phone', 'mail', 'title', 'intro', 'links', 'id']],
  ['Contact', { phone: { ...PHONE, extraField: 'x' } }, 'Contact.phone', ['label', 'href']],
];

// Werte, die nie in der Meldung stehen dürfen
const SECRET_VALUES: [string, unknown][] = [
  ['Contact', { phone: { label: 'Telefon', href: 'mailto:secretvalue@example.com' } }],
  ['Contact', { mail: { label: 'Mail', href: 'tel:+49secretvalue' } }],
  ['Contact', { phone: PHONE, links: [{ label: 'X', href: 'ftp://secretvalue.example' }] }],
  ['Steps', { items: [{ title: 'A' }], id: 'Secretvalue' }],
  ['Faq', { items: [{ question: 'F?', answer: 'A' }], id: 'secretvalue!' }],
  ['About', { paragraphs: ['Eins'], extraField: 'secretvalue' }],
];

function parse(component: string, props: unknown): unknown {
  return parseProps(component as Component, props as Props);
}

function errorLines(component: string, props: unknown): string[] {
  try {
    parse(component, props);
  } catch (error) {
    if (error instanceof Error) return error.message.split('\n').filter((line) => line.trim() !== '');
    throw error;
  }
  throw new Error(`${component}: kein Fehler geworfen`);
}

function linePattern(path: string): RegExp {
  return new RegExp(`^site-kit: ${path.replace(/\./g, '\\.')}: \\S`);
}

describe('AK-4: gültige Angaben für Steps, About, Faq und Contact', () => {
  it.each(VALID)('AK-4: %s %s ist gültig und kommt unverändert zurück', (component, _name, props) => {
    expect(parse(component, props)).toEqual(props);
  });
});

describe('AK-4: ungültige Angaben für Steps, About, Faq und Contact', () => {
  it.each(INVALID)('AK-4: %s – %s nennt %s', (component, _name, props, path) => {
    const lines = errorLines(component, props);
    expect(
      lines.some((line) => linePattern(path).test(line)),
      lines.join('\n'),
    ).toBe(true);
    expect(lines.every((line) => line.startsWith('site-kit: '))).toBe(true);
  });

  it('AK-4: Faq meldet mehrere Fehler mit je einer Zeile', () => {
    const lines = errorLines('Faq', { title: '', items: [{ question: '' }] });
    for (const path of ['Faq.title', 'Faq.items.0.question', 'Faq.items.0.answer']) {
      expect(
        lines.some((line) => linePattern(path).test(line)),
        `${path} fehlt in:\n${lines.join('\n')}`,
      ).toBe(true);
    }
  });
});

describe('AK-4: unbekannte Angaben und Werte in Meldungen', () => {
  it.each(UNKNOWN)(
    'AK-4: %s mit unbekannter Angabe nennt %s und die erlaubten Namen',
    (component, props, path, allowed) => {
      const lines = errorLines(component, props);
      const prefix = `site-kit: ${path}: unbekannte Angabe, erlaubt sind `;
      const line = lines.find((entry) => entry.startsWith(prefix));
      expect(line, lines.join('\n')).toBeDefined();
      for (const name of allowed) expect(line).toContain(name);
      expect(lines.join('\n')).not.toContain('extraField');
    },
  );

  it.each(SECRET_VALUES)('AK-4: %s nennt den eingegebenen Wert nicht', (component, props) => {
    const lines = errorLines(component, props);
    expect(lines.length).toBeGreaterThan(0);
    expect(lines.join('\n').toLowerCase()).not.toContain('secretvalue');
  });
});

describe('AK-4: Contact ohne phone und mail', () => {
  it.each([
    ['ohne Angaben', {}],
    ['mit allen anderen Angaben', { id: 'contact', title: 'Kontakt', intro: 'Hallo', links: [LINK] }],
  ])('AK-4: Contact %s meldet die fehlende Kontaktangabe', (_name, props) => {
    expect(errorLines('Contact', props)).toContain(NO_WAY);
  });

  it('AK-4: Build mit Contact ohne phone und mail erzeugt keine Seite und meldet den Fehler', async () => {
    const site = await buildSite({
      options: { theme: THEME },
      files: {
        'src/pages/index.astro': [
          '---',
          "import Contact from '@codeslage/site-kit/Contact.astro';",
          '---',
          '<html lang="de"><head><title>Test</title></head><body>',
          '<Contact title="Kontakt" intro="Hallo" />',
          '</body></html>',
        ].join('\n'),
      },
    });
    try {
      expect(site.ok).toBe(false);
      expect(site.output).toContain(NO_WAY);
      expect(await site.built('index.html')).toBeUndefined();
    } finally {
      await site.cleanup();
    }
  }, 60_000);
});
