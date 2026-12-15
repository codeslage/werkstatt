import { describe, expect, it } from 'vitest';
import { findLeaks } from '../src/leak.ts';

const ANSWERS = [
  'Der Plan war zu optimistisch, weil wir die Abnahme vergessen hatten.',
  'Mein Kunde in Hamburg hat das Projekt fast abgebrochen.',
  'Ja.',
];
const POST = 'Lehre der Woche: Der Plan war zu optimistisch, weil wir die Abnahme vergessen hatten.';

describe('Interview-Leck in Ablage-Texten (AK-17, AK-7)', () => {
  it('lässt Antworten durch, die im Post stehen', () => {
    expect(findLeaks(ANSWERS, POST, [{ name: 'konferenz.md', content: `Zitat: ${POST}` }])).toEqual([]);
  });

  it('findet eine Antwort, die nicht im Post steht, auch mit anderem Umbruch und Großschreibung', () => {
    const protocol = 'Rolle Prüfer: mein Kunde in\nHamburg hat das Projekt FAST abgebrochen – heikel.';
    expect(findLeaks(ANSWERS, POST, [{ name: 'konferenz.md', content: protocol }])).toEqual([
      'konferenz.md: enthält Interview-Antwort außerhalb des Posts: „Mein Kunde in Hamburg hat das Projekt fast abgebrochen.“',
    ]);
  });

  it('findet auch ein Bruchstück aus mindestens fünf Wörtern', () => {
    const protocol = 'Notiz: Kunde in Hamburg hat das Projekt – nicht erwähnen.';
    expect(findLeaks(ANSWERS, POST, [{ name: 'entwurf.md', content: protocol }])).toHaveLength(1);
  });

  it('meldet keine kurzen Allerweltsantworten und keine Wörter, die nur einzeln vorkommen', () => {
    const protocol = 'Ja. Der Kunde war zufrieden. Hamburg ist schön. Das Projekt läuft.';
    expect(findLeaks(ANSWERS, POST, [{ name: 'konferenz.md', content: protocol }])).toEqual([]);
  });

  it('meldet jede Datei einzeln', () => {
    const leak = 'Mein Kunde in Hamburg hat das Projekt fast abgebrochen.';
    expect(
      findLeaks(ANSWERS, POST, [
        { name: 'a.md', content: leak },
        { name: 'b.md', content: leak },
      ]),
    ).toHaveLength(2);
  });
});

describe('Interview-Leck in anderer Zeichenform (AK-17)', () => {
  it('findet eine Antwort auch in zerlegter Form (NFD, z. B. vom Mac kopiert)', () => {
    const answer = 'Wir hätten fast drei Wochen für die Prüfung gebraucht';
    const texts = [{ name: 'konferenz.md', content: `Zitat: ${answer}.` }];
    expect(findLeaks([answer.normalize('NFD')], 'Kurzer Post.', texts)).toHaveLength(1);
    expect(
      findLeaks([answer], 'Kurzer Post.', [
        { name: 'konferenz.md', content: texts[0]?.content.normalize('NFD') ?? '' },
      ]),
    ).toHaveLength(1);
  });
});
