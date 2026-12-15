import { describe, expect, it } from 'vitest';
import { deviation, editDistance, wordDiff } from '../src/diff.ts';

const words = (count: number, prefix = 'wort'): string[] =>
  Array.from({ length: count }, (_, i) => `${prefix}${String(i)}`);

describe('Abweichungsmaß (AK-16)', () => {
  it('ist 0 % für einen unveränderten Text', () => {
    const text = 'Soll 10 Stunden, Ist 6 Stunden. Danke!';
    expect(deviation(text, text)).toBe(0);
    expect(deviation('', '')).toBe(0);
  });

  it('ist 1 % für ein ersetztes Wort in 100 Wörtern', () => {
    const draft = words(100);
    const final = [...draft];
    final[42] = 'anders';
    expect(deviation(draft.join(' '), final.join(' '))).toBe(1);
  });

  it('ist 100 % für einen neu geschriebenen Text', () => {
    expect(deviation(words(20).join(' '), words(30, 'neu').join(' '))).toBe(100);
    expect(deviation('', 'ganz neuer Text')).toBe(100);
  });

  it('zählt Satzzeichen und Zeilenumbrüche nicht, Groß- und Kleinschreibung schon', () => {
    expect(deviation('Heute: 10 Stunden.', 'Heute 10\nStunden!')).toBe(0);
    expect(deviation('heute zehn Stunden gebaut', 'Heute zehn Stunden gebaut')).toBe(25);
  });

  it('teilt durch die Wortzahl des längeren Textes und rundet auf ganze Prozent', () => {
    // 1 inserted word, longer text has 3 words: 33 %.
    expect(deviation('eins zwei', 'eins zwei drei')).toBe(33);
    expect(deviation('eins zwei drei', 'eins drei')).toBe(33);
  });
});

describe('Wortänderungen als Rohwert (AK-16)', () => {
  it('zeigt auch Änderungen, die gerundet 0 % ergeben', () => {
    const draft = words(250);
    const final = [...draft];
    final[7] = 'anders';
    expect(deviation(draft.join(' '), final.join(' '))).toBe(0);
    expect(editDistance(draft.join(' '), final.join(' '))).toEqual({ changes: 1, words: 250 });
  });
});

describe('Wort-Unterschied (AK-15)', () => {
  it('markiert entfernte und neue Wörter', () => {
    expect(wordDiff('Wir haben drei Wochen gebraucht', 'Wir brauchten zwölf Tage')).toBe(
      'Wir [-haben drei Wochen gebraucht-] {+brauchten zwölf Tage+}',
    );
  });

  it('zeigt ein eingefügtes Wort nur als Einfügung', () => {
    expect(wordDiff('Text des Posts', 'Text des neuen Posts')).toBe('Text des {+neuen+} Posts');
    expect(wordDiff('Text des neuen Posts', 'Text des Posts')).toBe('Text des [-neuen-] Posts');
  });

  it('gibt einen unveränderten Text unverändert zurück', () => {
    expect(wordDiff('Soll und Ist.', 'Soll und Ist')).toBe('Soll und Ist');
  });

  it('fasst Änderungen an mehreren Stellen getrennt zusammen', () => {
    expect(wordDiff('a b c d e', 'a x c d y')).toBe('a [-b-] {+x+} c d [-e-] {+y+}');
  });
});
