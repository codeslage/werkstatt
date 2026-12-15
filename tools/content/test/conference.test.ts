import { describe, expect, it } from 'vitest';
import { validateConference } from '../src/conference.ts';

const ROUND_1 = [
  '## Runde 1',
  '',
  'Unabhängig: ja',
  '',
  '### Party-Pooper',
  '',
  'Urteil: ok',
  'Begründung: Die Zahl ist neu und überrascht.',
  '',
  '### Prüfer',
  '',
  'Urteil: befunde',
  'Begründung: Quelle für die 34 % fehlt im Text.',
].join('\n');

const ROUND_2 = [
  '## Runde 2',
  '',
  '### Ghostwriter',
  '',
  'Antwort: Quelle im Text ergänzt.',
  '',
  '### Party-Pooper',
  '',
  'Urteil: ok',
  'Begründung: unverändert gut.',
  '',
  '### Prüfer',
  '',
  'Urteil: ok',
  'Begründung: Quelle passt.',
].join('\n');

function result(value: string, reason = 'Begründung: Bereit zur Abnahme.'): string {
  return ['## Ergebnis', '', `Ergebnis: ${value}`, reason].join('\n');
}

function protocol(...sections: string[]): string {
  return ['# Redaktionskonferenz 2026-12-09-zahl-der-woche', '', ...sections].join('\n\n');
}

describe('Gerüst des Konferenz-Protokolls (AK-5)', () => {
  it('akzeptiert ein vollständiges Protokoll mit einer oder zwei Runden', () => {
    expect(validateConference(protocol(ROUND_1, result('entwurf')))).toEqual([]);
    expect(validateConference(protocol(ROUND_1, ROUND_2, result('entwurf')))).toEqual([]);
  });

  it('verlangt Runde 1 und das Ergebnis', () => {
    expect(validateConference(protocol(result('entwurf')))).toContain('Abschnitt fehlt: Runde 1');
    expect(validateConference(protocol(ROUND_1))).toContain('Abschnitt fehlt: Ergebnis');
  });

  it('verlangt, dass Runde 1 unabhängig war', () => {
    const dependent = ROUND_1.replace('Unabhängig: ja', 'Unabhängig: nein');
    expect(validateConference(protocol(dependent, result('entwurf')))).toContain(
      'Runde 1: „Unabhängig: ja“ fehlt (Bewertungen ohne Kenntnis der anderen)',
    );
  });

  it('verlangt in jeder Runde Urteil und Begründung beider Kritiker', () => {
    const noReason = ROUND_1.replace('Begründung: Die Zahl ist neu und überrascht.', '');
    expect(validateConference(protocol(noReason, result('entwurf')))).toContain(
      'Runde 1, Party-Pooper: Begründung fehlt',
    );
    const noTester = ROUND_1.slice(0, ROUND_1.indexOf('### Prüfer'));
    expect(validateConference(protocol(noTester, result('entwurf')))).toContain('Runde 1: Rolle fehlt: Prüfer');
    const badVerdict = ROUND_1.replace('Urteil: befunde', 'Urteil: vielleicht');
    expect(validateConference(protocol(badVerdict, result('entwurf')))).toContain(
      'Runde 1, Prüfer: unbekanntes Urteil „vielleicht“',
    );
  });
});

describe('Veto, Runden und Ergebnis im Konferenz-Protokoll (AK-5)', () => {
  it('lässt das Veto nur dem Party-Pooper', () => {
    const vetoByTester = ROUND_1.replace('Urteil: befunde', 'Urteil: veto');
    expect(validateConference(protocol(vetoByTester, result('entwurf')))).toContain(
      'Runde 1, Prüfer: unbekanntes Urteil „veto“',
    );
  });

  it('lässt nach einem Veto keinen Entwurf zur Abnahme zu', () => {
    const veto = ROUND_1.replace('Urteil: ok', 'Urteil: veto');
    expect(validateConference(protocol(veto, result('entwurf')))).toContain(
      'Ergebnis: „entwurf“ trotz Veto des Party-Poopers in der letzten Runde',
    );
    expect(validateConference(protocol(veto, result('kein-post', 'Begründung: Könnte jeder posten.')))).toEqual([]);
    expect(validateConference(protocol(veto, ROUND_2, result('entwurf')))).toEqual([]);
  });

  it('verlangt in jeder Überarbeitungsrunde die Antwort des Ghostwriters', () => {
    const noAnswer = ROUND_2.replace('### Ghostwriter\n\nAntwort: Quelle im Text ergänzt.\n\n', '');
    expect(validateConference(protocol(ROUND_1, noAnswer, result('entwurf')))).toContain(
      'Runde 2: Antwort des Ghostwriters fehlt',
    );
  });

  it('erlaubt höchstens zwei Überarbeitungsrunden', () => {
    const round3 = ROUND_2.replace('## Runde 2', '## Runde 3');
    const round4 = ROUND_2.replace('## Runde 2', '## Runde 4');
    expect(validateConference(protocol(ROUND_1, ROUND_2, round3, result('entwurf')))).toEqual([]);
    expect(validateConference(protocol(ROUND_1, ROUND_2, round3, round4, result('entwurf')))).toContain(
      'Runde 4: höchstens zwei Überarbeitungsrunden (Runde 2 und 3)',
    );
  });

  it('verlangt Runden in fortlaufender Reihenfolge', () => {
    const round3 = ROUND_2.replace('## Runde 2', '## Runde 3');
    expect(validateConference(protocol(ROUND_1, round3, result('entwurf')))).toContain(
      'Runde 3: Runden müssen fortlaufend nummeriert sein',
    );
  });

  it('kennt nur die drei Ergebnisse und verlangt eine Begründung', () => {
    expect(validateConference(protocol(ROUND_1, result('vielleicht')))).toContain(
      'Ergebnis: unbekannt „vielleicht“ (entwurf | kein-post | frage)',
    );
    expect(validateConference(protocol(ROUND_1, result('frage', '')))).toContain('Ergebnis: Begründung fehlt');
  });

  it('lehnt unbekannte Abschnitte ab', () => {
    expect(validateConference(protocol(ROUND_1, '## Notizen\n\nIrgendwas', result('entwurf')))).toContain(
      'Unbekannter Abschnitt: Notizen',
    );
  });
});

describe('Doppeltes und Reihenfolge im Konferenz-Protokoll (AK-5)', () => {
  it('lehnt ein doppeltes Feld ab, statt das frühere still zu überschreiben', () => {
    const twice = ROUND_1.replace('Urteil: ok', 'Urteil: veto').replace(
      'Begründung: Die Zahl ist neu und überrascht.',
      'Begründung: Die Zahl ist neu und überrascht.\nUrteil: ok',
    );
    expect(validateConference(protocol(twice, result('entwurf')))).toContain(
      'Runde 1, Party-Pooper: Feld doppelt: Urteil',
    );
    const header = ROUND_1.replace('Unabhängig: ja', 'Unabhängig: ja\nUnabhängig: ja');
    expect(validateConference(protocol(header, result('entwurf')))).toContain('Runde 1: Feld doppelt: Unabhängig');
  });

  it('lehnt eine doppelte Rolle ab', () => {
    const second = '### Party-Pooper\n\nUrteil: ok\nBegründung: doch gut.';
    expect(validateConference(protocol(`${ROUND_1}\n\n${second}`, result('entwurf')))).toContain(
      'Runde 1: Rolle doppelt: Party-Pooper',
    );
  });

  it('lehnt einen doppelten Abschnitt Ergebnis ab', () => {
    expect(validateConference(protocol(ROUND_1, result('entwurf'), result('entwurf')))).toContain(
      'Abschnitt doppelt: Ergebnis',
    );
  });

  it('verlangt das Ergebnis als letzten Abschnitt', () => {
    expect(validateConference(protocol(result('entwurf'), ROUND_1))).toContain(
      'Ergebnis muss der letzte Abschnitt sein',
    );
    expect(validateConference(protocol(ROUND_1, result('entwurf'), ROUND_2))).toContain(
      'Ergebnis muss der letzte Abschnitt sein',
    );
  });
});

describe('Nichts im Konferenz-Protokoll wird still übergangen (AK-5)', () => {
  it('lehnt Felder vor dem ersten Abschnitt ab', () => {
    expect(validateConference(`Urteil: veto\n\n${protocol(ROUND_1, result('entwurf'))}`)).toContain(
      'Feld außerhalb eines Abschnitts: Urteil',
    );
    expect(validateConference(`### Party-Pooper\n\n${protocol(ROUND_1, result('entwurf'))}`)).toContain(
      'Rolle außerhalb eines Abschnitts: Party-Pooper',
    );
  });

  it('lehnt Rollen im Ergebnis ab', () => {
    const extra = `${result('kein-post')}\n\n### Party-Pooper\n\nErgebnis: entwurf`;
    expect(validateConference(protocol(ROUND_1, extra))).toContain('Ergebnis: unbekannte Rolle Party-Pooper');
  });
});

describe('Nur bekannte Felder im Konferenz-Protokoll (AK-5)', () => {
  it('lehnt unbekannte Felder in Runde, Rolle und Ergebnis ab', () => {
    const round = ROUND_1.replace('Unabhängig: ja', 'Unabhängig: ja\nUrteil: veto');
    expect(validateConference(protocol(round, result('entwurf')))).toContain('Runde 1: unbekanntes Feld Urteil');
    const role = ROUND_1.replace('Urteil: befunde', 'Urteil: befunde\nFazit: kein-post');
    expect(validateConference(protocol(role, result('entwurf')))).toContain('Runde 1, Prüfer: unbekanntes Feld Fazit');
    const end = `${result('entwurf')}\nParty-Pooper: veto`;
    expect(validateConference(protocol(ROUND_1, end))).toContain('Ergebnis: unbekanntes Feld Party-Pooper');
    const ghost = ROUND_2.replace('Antwort: Quelle im Text ergänzt.', 'Antwort: Quelle im Text ergänzt.\nUrteil: ok');
    expect(validateConference(protocol(ROUND_1, ghost, result('entwurf')))).toContain(
      'Runde 2, Ghostwriter: unbekanntes Feld Urteil',
    );
  });
});
