import { describe, expect, it } from 'vitest';
import { parsePost } from '../src/post.ts';
import { isInEveningWindow, validatePost } from '../src/schema.ts';
import { validPost, withField } from './fixtures.ts';

const errorsOf = (text: string): string[] => validatePost(parsePost(text).fields);

describe('Frontmatter prüfen (AK-6, Artikel VII)', () => {
  it('akzeptiert einen gültigen Post', () => {
    expect(errorsOf(validPost)).toEqual([]);
  });

  it('akzeptiert einen Post ohne Zeitpunkt (sofort nach der Abnahme, G3)', () => {
    expect(errorsOf(withField(validPost, 'publish_at', undefined))).toEqual([]);
  });

  it.each(['id', 'kanal', 'format', 'status', 'quellen'])('verlangt das Feld %s', (key) => {
    const text =
      key === 'quellen' ? validPost.replace(/quellen:\n {2}- .*\n/, '') : withField(validPost, key, undefined);
    expect(errorsOf(text)).toContain(`Pflichtfeld fehlt: ${key}`);
  });

  it('lehnt unbekannte Felder ab', () => {
    expect(
      errorsOf(validPost.replace('status: geplant', ['status: geplant', 'prioritaet: hoch'].join('\n'))),
    ).toContain('Unbekanntes Feld: prioritaet');
  });

  it.each([
    ['id', 'id: Zahl der Woche'],
    ['kanal', 'kanal: instagram'],
    ['status', 'status: entwurf'],
    ['publish_at', 'publish_at: morgen abend'],
    ['publish_at', 'publish_at: 2026-12-09T19:00:00'],
    ['format', 'format:'],
  ])('lehnt einen ungültigen Wert in %s ab', (key, line) => {
    expect(errorsOf(withField(validPost, key, line)).some((error) => error.startsWith(`${key}:`))).toBe(true);
  });

  it('lehnt falsche Typen ab', () => {
    expect(errorsOf(validPost.replace(/quellen:\n {2}- (.*)\n/, 'quellen: $1\n'))).toContain('quellen: Liste erwartet');
    expect(errorsOf(withField(validPost, 'kanal', 'kanal:\n  - linkedin'))).toContain('kanal: Text erwartet');
  });

  it('lehnt Quellen ohne Commit oder außerhalb von werkstatt ab', () => {
    const text = validPost.replace('werkstatt@0123abc:specs', 'internal@0123abc:specs');
    expect(errorsOf(text)).toContain(
      'quellen: „internal@0123abc:specs/06-webseite/retro.md“ ist keine Quelle der Form werkstatt@<commit>:<pfad>',
    );
  });

  it('lehnt einen Zeitpunkt außerhalb des Abendfensters ab (AK-19, P4)', () => {
    expect(errorsOf(withField(validPost, 'publish_at', 'publish_at: 2026-12-09T15:59:00+01:00'))).toContain(
      'publish_at: 2026-12-09T15:59:00+01:00 liegt außerhalb des Abendfensters 16:00–22:45 Uhr deutscher Zeit',
    );
  });
});

describe('Abendfenster 16:00–22:45 Uhr deutscher Zeit (AK-19, P4)', () => {
  it.each([
    ['2026-12-09T15:00:00Z', true], // Winter: 16:00 MEZ
    ['2026-12-09T21:45:00Z', true], // Winter: 22:45 MEZ
    ['2026-12-09T14:59:00Z', false], // Winter: 15:59 MEZ
    ['2026-12-09T21:46:00Z', false], // Winter: 22:46 MEZ
    ['2026-07-09T14:00:00Z', true], // Sommer: 16:00 MESZ
    ['2026-07-09T20:45:00Z', true], // Sommer: 22:45 MESZ
    ['2026-07-09T13:59:00Z', false], // Sommer: 15:59 MESZ
    ['2026-07-09T20:46:00Z', false], // Sommer: 22:46 MESZ
  ])('%s → %s', (iso, expected) => {
    expect(isInEveningWindow(new Date(iso))).toBe(expected);
  });
});
