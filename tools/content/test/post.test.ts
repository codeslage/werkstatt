import { describe, expect, it } from 'vitest';
import { parsePost } from '../src/post.ts';
import { validPost } from './fixtures.ts';

describe('Post-Datei lesen (Plan, Datenmodell)', () => {
  it('liest Felder, Listen, Kommentare und Text', () => {
    const post = parsePost(validPost);
    expect(post.fields).toEqual({
      id: '2026-12-09-zahl-der-woche',
      kanal: 'linkedin',
      format: 'zahl-der-woche',
      publish_at: '2026-12-09T19:00:00+01:00',
      status: 'geplant',
      quellen: ['werkstatt@0123abc:specs/06-webseite/retro.md'],
      rechnungen: ['12,0 h von 35,75 h = 34 %'],
      interview: ['Ich hätte mit drei Wochen gerechnet.'],
    });
    expect(post.body).toBe('Text des Posts\n');
  });

  it('liest eine Zuordnung in geschweiften Klammern', () => {
    const text = validPost.replace(
      'status: geplant',
      'status: veroeffentlicht\nveroeffentlicht: { am: 2026-12-09T19:05:00+01:00, link: https://example.com/p/1 }',
    );
    expect(parsePost(text).fields['veroeffentlicht']).toEqual({
      am: '2026-12-09T19:05:00+01:00',
      link: 'https://example.com/p/1',
    });
  });

  it('behält # innerhalb von Anführungszeichen', () => {
    const text = validPost.replace("'12,0 h von 35,75 h = 34 %'", "'Platz # 1'");
    expect(parsePost(text).fields['rechnungen']).toEqual(['Platz # 1']);
  });

  it('lehnt eine Datei ohne Frontmatter ab', () => {
    expect(() => parsePost('Nur Text\n')).toThrow(/Frontmatter/);
  });

  it('lehnt doppelte Felder und unlesbare Zeilen ab, statt zu raten', () => {
    expect(() => parsePost(validPost.replace('kanal: linkedin', ['kanal: linkedin', 'kanal: x'].join('\n')))).toThrow(
      /doppelt/,
    );
    expect(() => parsePost(validPost.replace('kanal: linkedin', 'kanal linkedin'))).toThrow(/Zeile/);
    expect(() => parsePost(validPost.replace('  - werkstatt@', '- werkstatt@'))).toThrow(/Zeile/);
  });
});

describe('Post-Datei lesen: Grenzfälle (Review T-02)', () => {
  it('lehnt ein nicht geschlossenes Anführungszeichen ab', () => {
    expect(() => parsePost(validPost.replace("'Ich hätte mit drei Wochen gerechnet.'", "'Ich hätte"))).toThrow(
      /Anführungszeichen/,
    );
  });

  it('lehnt YAML-Escapes ab, statt sie falsch zu übernehmen', () => {
    expect(() => parsePost(validPost.replace("'Ich hätte mit drei Wochen gerechnet.'", "'It''s'"))).toThrow(
      /Anführungszeichen/,
    );
  });

  it('lehnt doppelte Schlüssel in einer Zuordnung ab', () => {
    const text = validPost.replace('status: geplant', 'status: geplant\nveroeffentlicht: { am: a, am: b }');
    expect(() => parsePost(text)).toThrow(/am doppelt/);
  });

  it('meldet Felder wie constructor nicht als doppelt', () => {
    const text = validPost.replace('status: geplant', 'status: geplant\nconstructor: x');
    expect(parsePost(text).fields['constructor']).toBe('x');
  });
});

describe('Post-Datei lesen: Grenzfälle (Review T-02, zweiter Durchlauf)', () => {
  it.each(['__proto__: x', '__proto__: { id: 2026-12-09-x }', '__proto__:\n  - x'])(
    'speichert %s als eigenes Feld, statt den Prototyp zu ändern',
    (line) => {
      const post = parsePost(validPost.replace('status: geplant', `status: geplant\n${line}`));
      expect(Object.keys(post.fields)).toContain('__proto__');
    },
  );

  it('behandelt einen Apostroph im Wort nicht als Anführungszeichen', () => {
    const text = validPost.replace("  - 'Ich hätte mit drei Wochen gerechnet.'", "  - Das geht's schneller # Notiz");
    expect(parsePost(text).fields['interview']).toEqual(["Das geht's schneller"]);
  });
});
