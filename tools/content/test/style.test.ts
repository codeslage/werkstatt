import { describe, expect, it } from 'vitest';
import { checkStyle, parseStyleRules, type StyleRules } from '../src/style.ts';

const RULES: StyleRules = {
  minZeichen: 40,
  maxZeichen: 400,
  sprache: 'de',
  maxHashtags: 2,
  maxEmojis: 1,
  verboten: ['in der heutigen schnelllebigen Zeit', 'Gamechanger'],
  anlassKriterien: ['Zahl', 'Entscheidung', 'Fehler'],
};

const GOOD =
  'Wir haben die Webseite in 12 Stunden statt in fünf Wochen gebaut, und ich erkläre, warum das so ist. #BuildingInPublic';

function styleguide(rules: object): string {
  return `# Styleguide\n\nStimme: direkt, du.\n\n\`\`\`json\n${JSON.stringify(rules, null, 2)}\n\`\`\`\n`;
}

describe('Styleguide-Regeln lesen (AK-3, AK-6)', () => {
  it('liest den JSON-Block aus dem Styleguide', () => {
    expect(parseStyleRules(styleguide(RULES))).toEqual(RULES);
  });

  it('lehnt einen Styleguide ohne JSON-Block ab', () => {
    expect(() => parseStyleRules('# Styleguide\n\nNur Prosa.\n')).toThrow(/JSON-Block/);
  });

  it('lehnt mehr als einen JSON-Block ab', () => {
    expect(() => parseStyleRules(styleguide(RULES) + styleguide(RULES))).toThrow(/genau ein/);
  });

  it('lehnt kaputtes JSON ab', () => {
    expect(() => parseStyleRules('```json\n{ maxZeichen: 1 }\n```\n')).toThrow(/JSON/);
  });

  it('lehnt eine unbekannte Regel ab', () => {
    expect(() => parseStyleRules(styleguide({ ...RULES, maxAusrufezeichen: 1 }))).toThrow(
      /Unbekannte Regel: maxAusrufezeichen/,
    );
  });

  it.each(['minZeichen', 'maxZeichen', 'sprache', 'maxHashtags', 'maxEmojis', 'verboten', 'anlassKriterien'])(
    'verlangt die Regel %s',
    (key) => {
      const rules: Record<string, unknown> = { ...RULES };
      delete rules[key];
      expect(() => parseStyleRules(styleguide(rules))).toThrow(new RegExp(`Regel fehlt: ${key}`));
    },
  );

  it.each([
    [{ maxZeichen: -1 }, /maxZeichen/],
    [{ maxHashtags: 1.5 }, /maxHashtags/],
    [{ minZeichen: 500 }, /minZeichen/],
    [{ sprache: 'en' }, /sprache/],
    [{ verboten: 'Gamechanger' }, /verboten/],
    [{ verboten: [''] }, /verboten/],
    [{ anlassKriterien: [] }, /anlassKriterien/],
  ])('lehnt einen ungültigen Wert ab: %o', (patch, error) => {
    expect(() => parseStyleRules(styleguide({ ...RULES, ...patch }))).toThrow(error);
  });
});

describe('Text gegen die Regeln prüfen (AK-6)', () => {
  it('akzeptiert einen Text, der alle Regeln einhält', () => {
    expect(checkStyle(GOOD, RULES)).toEqual([]);
  });

  it('meldet einen zu kurzen und einen zu langen Text', () => {
    expect(checkStyle('Zu kurz und das ist es.', RULES)).toContain('Länge: 23 Zeichen, mindestens 40');
    expect(checkStyle(`${GOOD} ${'und noch mehr '.repeat(30)}`, RULES).some((e) => /höchstens 400/.test(e))).toBe(true);
  });

  it('zählt die Länge an der Grenze genau', () => {
    const atMax = { ...RULES, maxZeichen: GOOD.length };
    expect(checkStyle(GOOD, atMax)).toEqual([]);
    expect(checkStyle(GOOD, { ...atMax, maxZeichen: GOOD.length - 1 })).toHaveLength(1);
  });

  it('meldet zu viele Hashtags, die Grenze ist erlaubt', () => {
    expect(checkStyle(`${GOOD} #KI`, RULES)).toEqual([]);
    expect(checkStyle(`${GOOD} #KI #KMU`, RULES)).toContain('Hashtags: 3, höchstens 2');
  });

  it('meldet zu viele Emojis, die Grenze ist erlaubt', () => {
    expect(checkStyle(`${GOOD} 🚀`, RULES)).toEqual([]);
    expect(checkStyle(`${GOOD} 🚀🔥`, RULES)).toContain('Emojis: 2, höchstens 1');
  });

  it('meldet verbotene Floskeln unabhängig von Groß- und Kleinschreibung', () => {
    expect(checkStyle(`${GOOD} Ein echter gamechanger.`, RULES)).toContain('Verbotene Floskel: „Gamechanger“');
  });

  it('meldet einen Text, der nicht auf Deutsch ist', () => {
    const english =
      'We built the website in 12 hours instead of five weeks, and I will explain why this is the case for you.';
    expect(checkStyle(english, RULES)).toContain('Sprache: Text ist nicht auf Deutsch');
  });
});

describe('Text gegen die Regeln prüfen: Grenzfälle (Review T-03)', () => {
  it('erlaubt genau minZeichen Zeichen', () => {
    expect(checkStyle(GOOD, { ...RULES, minZeichen: GOOD.length })).toEqual([]);
    expect(checkStyle(GOOD, { ...RULES, minZeichen: GOOD.length + 1 })).toHaveLength(1);
  });

  it.each([
    ['👨‍💻', 1],
    ['🇩🇪', 1],
    ['1️⃣', 1],
    ['❤️', 1],
    ['© ™ ↔', 0],
  ])('zählt %s als %i Emoji (sichtbare Zeichen)', (emoji, count) => {
    const errors = checkStyle(`${GOOD} ${emoji}`, { ...RULES, maxEmojis: 0 });
    expect(errors.filter((error) => error.startsWith('Emojis'))).toEqual(
      count === 0 ? [] : [`Emojis: ${count}, höchstens 0`],
    );
  });

  it('findet eine Floskel auch über Zeilenumbruch und doppelte Leerzeichen', () => {
    const text = `${GOOD} In der heutigen\nschnelllebigen  Zeit.`;
    expect(checkStyle(text, RULES)).toContain('Verbotene Floskel: „in der heutigen schnelllebigen Zeit“');
  });

  it('findet eine Floskel nicht als Teil eines längeren Worts', () => {
    expect(checkStyle(`${GOOD} Ein entspannender Abend.`, { ...RULES, verboten: ['spannend'] })).toEqual([]);
    expect(checkStyle(`${GOOD} Das ist spannend.`, { ...RULES, verboten: ['spannend'] })).toHaveLength(1);
  });

  it('zählt URL-Anker und Platzierungen nicht als Hashtag', () => {
    const text = `${GOOD} Mehr unter https://codeslage.de/#kontakt, Platz #1.`;
    expect(checkStyle(text, { ...RULES, maxHashtags: 1 })).toEqual([]);
  });

  it('akzeptiert einen deutschen Text ohne Funktionswörter aus der Liste', () => {
    const text = 'Neues Release: Version 2.0 veröffentlicht. Danke allen Beteiligten, großartige Arbeit!';
    expect(checkStyle(text, RULES)).toEqual([]);
  });

  it('akzeptiert einen deutschen Text mit englischen Fachbegriffen', () => {
    const text = 'Ich habe das Deployment mit Pull Requests und Auto-Merge für dich gebaut, und es läuft.';
    expect(checkStyle(text, RULES)).toEqual([]);
  });
});
