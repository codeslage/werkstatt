// Prüft die Grenzfälle der Link- und Schriftlisten-Angaben: Was kein Ziel oder keinen Namen hat, wird abgelehnt.
import { describe, expect, it } from 'vitest';
import { parseProps, parseTheme } from '@codeslage/site-kit/schema';

const footer = (href: string) => ({ name: 'Testladen', legalLinks: [{ label: 'Impressum', href }] });
const baseTheme = {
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
const withBody = (body: string) => ({ ...baseTheme, fonts: { ...baseTheme.fonts, body } });

describe('Links', () => {
  it.each([
    'https://example.com',
    'https://example.com/pfad?x=1#a',
    'https://www.example.com:8443/',
    'mailto:info@example.com',
    'tel:+49301234',
    '#kontakt',
    '/impressum/',
  ])('akzeptiert %s', (href) => {
    expect(() => parseProps('SiteFooter', footer(href))).not.toThrow();
  });

  it.each([
    'https://?',
    'https://',
    'https:///pfad',
    'https://#x',
    'https://user:pass@example.com',
    'https://user@example.com',
    'https://example .com',
    'https://example.com/a b',
    'mailto:',
    'mailto:?subject=x',
    'tel:',
    'tel:-',
    'tel:abc',
    'tel:+49 30 1234',
    '#',
    '# x',
    '/pfad mit leerzeichen',
    'http://example.com',
  ])('lehnt %s ab, ohne den Wert zu nennen', (href) => {
    let message = '';
    try {
      parseProps('SiteFooter', footer(href));
    } catch (error) {
      message = (error as Error).message;
    }
    expect(message).toMatch(/^site-kit: SiteFooter\.legalLinks\.0\.href: \S/);
    // Der feste Grund nennt selbst „mailto:“, „tel:“ und „#anker“; er zählt nicht als eingegebener Wert.
    expect(message.replace(/erlaubt sind nur .*/, '')).not.toContain(href);
  });
});

describe('Schriftlisten', () => {
  it.each([
    'system-ui, sans-serif',
    'Georgia',
    '"Open Sans", Arial, sans-serif',
    "'Open Sans', serif",
    'Open Sans, serif',
    '-apple-system, sans-serif',
    'Georgia, "inherit"',
    'Default Font, serif',
  ])('akzeptiert %s', (body) => {
    expect(() => parseTheme(withBody(body))).not.toThrow();
  });

  it.each([
    ',',
    ' , ',
    'Georgia,',
    ',Georgia',
    'Georgia,,serif',
    '""',
    '"Open Sans',
    'Open Sans"',
    '"Open" Sans',
    '"A""B"',
    '1Georgia',
    'Source Serif 4',
    'Georgia, 2x',
    '-1',
    '-',
    'Georgia, -',
    'Georgia, -2x',
    'inherit, serif',
    'Georgia, INHERIT',
    'Initial',
    'unset',
    'Revert',
    'revert-layer, serif',
    'Georgia, Default',
  ])('lehnt "%s" ab', (body) => {
    expect(() => parseTheme(withBody(body))).toThrow(/^site-kit: theme\.fonts\.body: \S/);
  });
});

describe('Unbekannte Schlüssel', () => {
  const messageFor = (key: string) => {
    try {
      parseProps('LegalPage', { title: 'Impressum', text: 'Text', [key]: 'x' });
    } catch (error) {
      return (error as Error).message;
    }
    return '';
  };

  it.each(['extra1', 'textMuted', `a${'b'.repeat(29)}`])(
    'nennt den Schlüssel "%s", der wie eine Angabe des Kits aussieht',
    (key) => {
      expect(messageFor(key)).toBe(`site-kit: LegalPage.${key}: unbekannte Angabe`);
    },
  );

  it.each([
    'kunde@example.com',
    '+49 30 1234567',
    '030123456',
    'Max Muster wohnt in Berlin',
    'Anna-Musterfrau',
    'anna-musterfrau',
    'anna_musterfrau',
    `a${'b'.repeat(30)}`,
  ])('nennt den Schlüssel "%s" nicht, nur den bekannten Pfad', (key) => {
    const message = messageFor(key);
    expect(message).toBe('site-kit: LegalPage: unbekannte Angabe mit ungültigem Namen');
    expect(message).not.toContain(key);
  });
});
