import { describe, expect, it } from 'vitest';
import { parsePost } from '../src/post.ts';
import { checkInterviewInText, isInEveningWindow, validatePost } from '../src/schema.ts';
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

describe('Frontmatter prüfen: Grenzfälle (Review T-02)', () => {
  it.each(['2026-02-30T19:00:00+01:00', '2026-04-31T19:00:00+02:00', '2026-12-09T24:00:00+01:00'])(
    'lehnt den Zeitpunkt %s ab, den es nicht gibt',
    (value) => {
      expect(errorsOf(withField(validPost, 'publish_at', `publish_at: ${value}`))).toContain(
        `publish_at: ${value} ist kein Zeitpunkt mit Zeitzone (z. B. 2026-12-09T19:00:00+01:00)`,
      );
    },
  );

  it('lehnt eine ID mit unmöglichem Datum ab', () => {
    expect(errorsOf(withField(validPost, 'id', 'id: 2026-99-99-x'))).toContain(
      'id: „2026-99-99-x“ ist keine ID der Form JJJJ-MM-TT-name',
    );
  });

  it('lehnt leere Listeneinträge ab', () => {
    const text = validPost.replace("'Ich hätte mit drei Wochen gerechnet.'", "''");
    expect(errorsOf(text)).toContain('interview: leerer Eintrag');
  });

  const published = (map: string): string =>
    validPost.replace('status: geplant', `status: veroeffentlicht\nveroeffentlicht: ${map}`);

  it('akzeptiert veroeffentlicht mit Zeitpunkt und Link', () => {
    expect(
      errorsOf(published('{ am: 2026-12-09T19:05:00+01:00, link: https://www.linkedin.com/feed/update/1 }')),
    ).toEqual([]);
  });

  it.each([
    ['{ foo: bar }', 'veroeffentlicht: unbekannter Schlüssel foo'],
    ['{ am: 2026-12-09T19:05:00+01:00 }', 'veroeffentlicht: link fehlt'],
    ['{ am: morgen, link: https://example.com/1 }', 'veroeffentlicht: am ist kein Zeitpunkt mit Zeitzone'],
    ['{ am: 2026-12-09T19:05:00+01:00, link: kein-link }', 'veroeffentlicht: link ist keine https-Adresse'],
  ])('lehnt veroeffentlicht %s ab', (map, error) => {
    expect(errorsOf(published(map))).toContain(error);
  });
});

describe('Abendfenster 16:00–22:45 Uhr deutscher Zeit (AK-19, P4)', () => {
  it.each([
    ['2026-12-09T15:00:00Z', true], // Winter: 16:00 MEZ
    ['2026-12-09T21:45:00Z', true], // Winter: 22:45 MEZ
    ['2026-12-09T14:59:00Z', false], // Winter: 15:59 MEZ
    ['2026-12-09T21:46:00Z', false], // Winter: 22:46 MEZ
    ['2026-12-09T21:45:01Z', false], // Winter: 22:45:01 MEZ, nach dem Fenster
    ['2026-07-09T14:00:00Z', true], // Sommer: 16:00 MESZ
    ['2026-07-09T20:45:00Z', true], // Sommer: 22:45 MESZ
    ['2026-07-09T13:59:00Z', false], // Sommer: 15:59 MESZ
    ['2026-07-09T20:46:00Z', false], // Sommer: 22:46 MESZ
  ])('%s → %s', (iso, expected) => {
    expect(isInEveningWindow(new Date(iso))).toBe(expected);
  });
});

describe('Prototyp-Felder (Review T-02, zweiter Durchlauf)', () => {
  it('lehnt __proto__ als unbekanntes Feld ab und lässt kein Pflichtfeld darüber durch', () => {
    const text = withField(validPost, 'id', '__proto__: { id: 2026-12-09-x }');
    const errors = errorsOf(text);
    expect(errors).toContain('Unbekanntes Feld: __proto__');
    expect(errors).toContain('Pflichtfeld fehlt: id');
  });
});

describe('Interview-Pflicht und Aufhänger (T-06: AK-4, AK-18)', () => {
  const withoutInterview = validPost.replace("interview:\n  - 'Ich hätte mit drei Wochen gerechnet.'\n", '');

  it('verlangt mindestens eine gekennzeichnete Interview-Aussage', () => {
    expect(errorsOf(withoutInterview)).toContain('Pflichtfeld fehlt: interview');
  });

  it('verlangt, dass jede gekennzeichnete Aussage im Post steht', () => {
    const post = parsePost(validPost);
    expect(checkInterviewInText(post)).toEqual([
      'interview: „Ich hätte mit drei Wochen gerechnet.“ steht nicht im Post',
    ]);
    const withSentence = {
      ...post,
      body: 'Ehrlich gesagt: Ich hätte mit drei\nWochen gerechnet. Es wurden zwölf Tage.',
    };
    expect(checkInterviewInText(withSentence)).toEqual([]);
  });

  it('nimmt einen Aufhänger nur als öffentliche https-Adresse an', () => {
    expect(errorsOf(withField(validPost, 'kanal', 'kanal: linkedin\naufhaenger: https://example.org/studie'))).toEqual(
      [],
    );
    expect(errorsOf(withField(validPost, 'kanal', 'kanal: linkedin\naufhaenger: Gespräch mit Kunde'))).toContain(
      'aufhaenger: „Gespräch mit Kunde“ ist keine öffentliche Adresse (https://…)',
    );
  });

  it('lehnt LinkedIn-Adressen als Aufhänger ab', () => {
    for (const url of [
      'https://www.linkedin.com/posts/xyz',
      'https://de.linkedin.com/pulse/abc',
      'https://lnkd.in/abc',
    ]) {
      expect(errorsOf(withField(validPost, 'kanal', `kanal: linkedin\naufhaenger: ${url}`))).toContain(
        `aufhaenger: LinkedIn wird nicht als Quelle gelesen (${url})`,
      );
    }
  });

  it('verlangt auch mit Aufhänger einen Werkstatt-Bezug', () => {
    const trendOnly = validPost
      .replace('quellen:\n  - werkstatt@0123abc:specs/06-webseite/retro.md\n', '')
      .replace('kanal: linkedin', 'kanal: linkedin\naufhaenger: https://example.org/trend');
    expect(errorsOf(trendOnly)).toContain('Pflichtfeld fehlt: quellen');
  });
});

describe('Interview und Aufhänger lassen sich nicht umgehen (T-06: AK-4, AK-18)', () => {
  const hook = (url: string): string[] =>
    errorsOf(withField(validPost, 'kanal', `kanal: linkedin\naufhaenger: ${url}`));

  it('lehnt eine leere Interview-Liste ab', () => {
    const empty = validPost.replace("interview:\n  - 'Ich hätte mit drei Wochen gerechnet.'\n", 'interview:\n');
    expect(errorsOf(empty)).toContain('interview: mindestens eine Aussage nötig');
  });

  it('nimmt nur ganze Sätze ab drei Wörtern als Interview-Aussage', () => {
    const post = { ...parsePost(validPost), body: 'Ich hätte mit drei Wochen gerechnet. Text des Posts.' };
    const marked = (statements: string[]): typeof post => ({
      ...post,
      fields: { ...post.fields, interview: statements },
    });
    expect(checkInterviewInText(marked(['e']))).toEqual(['interview: „e“ ist keine Aussage (mindestens 3 Wörter)']);
    expect(checkInterviewInText(marked(['hätte mit drei Woche']))).toEqual([
      'interview: „hätte mit drei Woche“ steht nicht im Post',
    ]);
    expect(checkInterviewInText(marked(['hätte mit drei Wochen']))).toEqual([]);
    // Decomposed umlauts (NFD, e.g. copied from macOS) count like composed ones.
    expect(checkInterviewInText(marked(['hätte mit drei Wochen'.normalize('NFD')]))).toEqual([]);
  });

  it('lehnt weitere LinkedIn-Adressen ab', () => {
    for (const url of ['https://www.linkedin.com./posts/x', 'https://media.licdn.com/x', 'https://linkedin.cn/x']) {
      expect(hook(url)).toContain(`aufhaenger: LinkedIn wird nicht als Quelle gelesen (${url})`);
    }
  });

  it('lehnt Adressen im internen Repo ab', () => {
    const url = 'https://github.com/Codeslage/Internal/blob/main/x.md';
    expect(hook(url)).toContain(`aufhaenger: „${url}“ zeigt auf das interne Repo`);
    for (const variant of [
      'https://github.com/codeslage/internal.git',
      'https://github.com//codeslage/internal/x',
      'https://raw.githubusercontent.com/codeslage/internal/main/x',
    ]) {
      expect(hook(variant)).toContain(`aufhaenger: „${variant}“ zeigt auf das interne Repo`);
    }
    expect(hook('https://github.com/codeslage/internal-tools/x')).toEqual([]);
  });
});
