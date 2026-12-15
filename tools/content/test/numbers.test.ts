import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { checkNumbers, extractNumbers, readSources } from '../src/numbers.ts';

const SOURCE = 'Soll 35,75 h, Ist 12,0 h. Drei Wochen waren geplant. Es gab 1.000 Besuche.';

describe('Zahlen und Zahlwörter finden (AK-2)', () => {
  it('liest Ziffern im deutschen Format', () => {
    expect(extractNumbers('35,75 h und 12,0 h, 1.000 Besuche, 34 %, Version 2.5')).toEqual([35.75, 12, 1000, 34, 2.5]);
  });

  it('liest Zahlwörter, aber nicht den Artikel „ein“', () => {
    expect(extractNumbers('Drei Wochen, zwölf Tasks, zwanzig Minuten, ein Post, eine Idee')).toEqual([3, 12, 20]);
  });
});

describe('Zahlen gegen Quellen und Rechnungen prüfen (AK-2)', () => {
  it('akzeptiert Zahlen, die in den Quellen stehen, auch als Zahlwort', () => {
    expect(checkNumbers('In 12 Stunden statt drei Wochen, 1.000 Besuche.', [SOURCE], [])).toEqual([]);
  });

  it('meldet eine Zahl ohne Beleg', () => {
    expect(checkNumbers('Wir waren 5-mal schneller.', [SOURCE], [])).toEqual(['Zahl ohne Beleg: 5']);
  });

  it('meldet ein Zahlwort ohne Beleg', () => {
    expect(checkNumbers('Nach vier Wochen war es fertig.', [SOURCE], [])).toEqual(['Zahl ohne Beleg: vier (4)']);
  });

  it('akzeptiert das Ergebnis einer Rechnung mit belegten Eingaben', () => {
    expect(checkNumbers('Nur 34 % der Zeit.', [SOURCE], ['12,0 h von 35,75 h = 34 %'])).toEqual([]);
    expect(checkNumbers('Gut 23 Stunden gespart.', [SOURCE], ['35,75 h - 12,0 h = 23,75 h'])).toEqual([
      'Zahl ohne Beleg: 23',
    ]);
    expect(checkNumbers('23,75 Stunden gespart.', [SOURCE], ['35,75 h - 12,0 h = 23,75 h'])).toEqual([]);
  });

  it('lehnt eine Rechnung mit falschem Ergebnis ab', () => {
    expect(checkNumbers('Nur 40 % der Zeit.', [SOURCE], ['12,0 h von 35,75 h = 40 %'])).toContain(
      'Rechnung falsch: „12,0 h von 35,75 h = 40 %“ ergibt 34 %',
    );
  });

  it('lehnt eine Rechnung mit unbelegter Eingabe ab', () => {
    expect(checkNumbers('Nur 50 %.', [SOURCE], ['6 h von 12,0 h = 50 %'])).toContain(
      'Rechnung „6 h von 12,0 h = 50 %“: Eingabe ohne Beleg: 6',
    );
  });

  it('lehnt eine Rechnung ab, die es nicht lesen kann', () => {
    expect(checkNumbers('Text ohne Zahl.', [SOURCE], ['ungefähr die Hälfte'])).toContain(
      'Rechnung nicht lesbar: „ungefähr die Hälfte“',
    );
  });
});

describe('Quellen aus werkstatt lesen (AK-2)', () => {
  const repo = mkdtempSync(join(tmpdir(), 'content-numbers-'));
  afterAll(() => rmSync(repo, { recursive: true, force: true }));
  const git = (...args: string[]): string => execFileSync('git', ['-C', repo, ...args], { encoding: 'utf8' }).trim();
  git('init', '-q');
  git('config', 'user.email', 'test@example.com');
  git('config', 'user.name', 'Test');
  writeFileSync(join(repo, 'retro.md'), SOURCE);
  git('add', '.');
  git('commit', '-q', '-m', 'Quelle');
  const sha = git('rev-parse', '--short', 'HEAD');

  it('liest eine Quelle am angegebenen Commit', () => {
    expect(readSources(repo, [`werkstatt@${sha}:retro.md`])).toEqual([SOURCE]);
  });

  it('meldet eine Quelle, die es nicht gibt, mit Angabe', () => {
    expect(() => readSources(repo, [`werkstatt@${sha}:fehlt.md`])).toThrow(
      `Quelle nicht lesbar: werkstatt@${sha}:fehlt.md`,
    );
  });
});

describe('Grenzfälle (Review T-04)', () => {
  it('erkennt Ziffern mit Buchstaben direkt dahinter', () => {
    expect(checkNumbers('Wir waren 5x schneller, in 24h, 3fach so gut.', [SOURCE], [])).toEqual([
      'Zahl ohne Beleg: 5',
      'Zahl ohne Beleg: 24',
    ]);
  });

  it('liest zusammengesetzte Zahlwörter und -mal/-fach', () => {
    expect(
      extractNumbers('dreizehn, Fünfundzwanzig, zweihundert, einhundertzwölf, dreitausend, zweimal, dreifache'),
    ).toEqual([13, 25, 200, 112, 3000, 2, 3]);
    expect(checkNumbers('Wir waren zweimal schneller.', [SOURCE], [])).toEqual(['Zahl ohne Beleg: zweimal (2)']);
  });

  it('liest weder „ein“, „einmal“, „einfach“ noch Wörter, die nur so beginnen', () => {
    expect(extractNumbers('einmal einfach eins Achtung Elfmeter Viertelfinale Neunte')).toEqual([]);
  });

  it('liest „außer Acht“ nicht als Zahl', () => {
    expect(checkNumbers('Das haben wir außer Acht gelassen.', [SOURCE], [])).toEqual([]);
  });

  it('lehnt eine Rechnung ab, die durch 0 teilt', () => {
    const source = 'Es gab 0 Fehler.';
    expect(checkNumbers('Nur 99 %.', [source], ['0 h von 0 h = 99 %'])).toContain(
      'Rechnung nicht berechenbar: „0 h von 0 h = 99 %“',
    );
    expect(checkNumbers('7', [source], ['0 / 0 = 7'])).toContain('Rechnung nicht berechenbar: „0 / 0 = 7“');
  });
});

describe('Aufzählungen ohne Leerzeichen (Review T-04)', () => {
  it('liest jede Zahl einer Aufzählung wie 1,2,99', () => {
    expect(checkNumbers('Satz,5 und 1,2,99', [SOURCE], [])).toEqual([
      'Zahl ohne Beleg: 5',
      'Zahl ohne Beleg: 1,2',
      'Zahl ohne Beleg: 99',
    ]);
  });
});

describe('Grenzfälle (Review T-04, zweiter Durchlauf)', () => {
  const source = 'Soll 10 h, Ist 6 h.';

  it('erkennt Vielfache, Bruchteile und Zusammensetzungen mit Zahl als Stamm', () => {
    expect(
      extractNumbers(
        'doppelt, verdoppelt, Verdopplung, verdreifacht, halbiert, Hälfte, Drittel, Vierteln, dreiwöchiger, zweitägiger, zwanzigjährige, vierstündig',
      ),
    ).toEqual([2, 2, 2, 3, 0.5, 0.5, 1 / 3, 0.25, 3, 2, 20, 4]);
    for (const text of [
      'Wir waren doppelt so schnell.',
      'Die Zeit hat sich verdreifacht.',
      'Wir haben die Zeit halbiert.',
      'Ein Drittel weniger Aufwand.',
      'Nach dreiwöchiger Arbeit.',
      'Ein zweitägiger Sprint.',
      'Zwanzigjährige Erfahrung.',
    ]) {
      expect(checkNumbers(text, [source], []), text).toHaveLength(1);
    }
  });

  it('belegt einen Bruchteil mit einer Rechnung auf zwei Stellen', () => {
    expect(checkNumbers('Ein Drittel weniger.', ['Soll 9 h, Ist 3 h.'], ['3 h / 9 h = 0,33'])).toEqual([]);
  });

  it('liest Genitiv und ss-Schreibung', () => {
    expect(extractNumbers('binnen zweier Wochen, DREISSIG Tage')).toEqual([2, 30]);
  });

  it('liest lange Nachkommastellen nach einem Punkt als eine Zahl', () => {
    expect(extractNumbers('Das kostete 3.14159 Euro, Wert 0.12345')).toEqual([3.14159, 0.12345]);
    expect(checkNumbers('Wert 1.2345', ['1234'], [])).toEqual(['Zahl ohne Beleg: 1.2345']);
  });

  it('nimmt nur „außer Acht lassen“ aus, nicht „außer acht“', () => {
    expect(checkNumbers('Das bleibt außer Acht. Wir ließen es außer Acht.', [source], [])).toEqual([
      'Zahl ohne Beleg: Acht (8)',
    ]);
    expect(checkNumbers('Alle stimmten zu, außer acht Einwänden.', [source], [])).toEqual([
      'Zahl ohne Beleg: acht (8)',
    ]);
    expect(checkNumbers('Das wurde außer Acht gelassen.', [source], [])).toEqual([]);
  });

  it('liest Ziffern in Kennungen wie Q3 oder Commit-Hashes nicht als Zahl', () => {
    expect(extractNumbers('In Q3 mit Commit c70a7b0.')).toEqual([]);
  });
});

describe('Grenzfälle (Review T-04, dritter Durchlauf)', () => {
  const source = 'Soll 10 h, Ist 6 h.';

  it('liest „-einhalb“ und „anderthalb“', () => {
    expect(extractNumbers('zweieinhalb, Eineinhalb, dreieinhalb, Anderthalb')).toEqual([2.5, 1.5, 3.5, 1.5]);
    expect(checkNumbers('Wir haben zweieinhalb Stunden gebraucht.', [source], [])).toEqual([
      'Zahl ohne Beleg: zweieinhalb (2,5)',
    ]);
    expect(checkNumbers('Statt zweieinhalb Stunden.', ['Es waren 2,5 h.'], [])).toEqual([]);
  });

  it('prüft Ordnungszahlen vor „Mal“, aber nicht „zum ersten Mal“', () => {
    expect(checkNumbers('Zum dritten Mal lag die Schätzung daneben.', [source], [])).toEqual([
      'Zahl ohne Beleg: dritten (3)',
    ]);
    expect(checkNumbers('Das zwanzigste Mal, das siebte Mal.', [source], [])).toEqual([
      'Zahl ohne Beleg: zwanzigste (20)',
      'Zahl ohne Beleg: siebte (7)',
    ]);
    expect(checkNumbers('Zum sechsten Mal.', ['Soll 10 h.'], [])).toEqual(['Zahl ohne Beleg: sechsten (6)']);
    expect(checkNumbers('Zum ersten Mal, der zweite Punkt.', [source], [])).toEqual([]);
  });
});
