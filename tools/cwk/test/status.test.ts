import { describe, expect, it } from 'vitest';
import { evaluateStatus, parseState, type RepoState, renderOverview } from '../src/status.ts';

// Plan 05, T-21 (AK-4, AK-7, AK-9, AK-10, AK-26): Bewertung der nächtlichen Übersicht. Die Uhr ist ein Parameter;
// gezählt wird in Kalendertagen (UTC), weil geplante Läufe bei GitHub Stunden zu spät starten können.

const PIN = 'a'.repeat(40);
const LATEST = 'b'.repeat(40);

function repo(overrides: Partial<RepoState> = {}): RepoState {
  return {
    name: 'demo',
    visibility: 'public',
    pin: PIN,
    installed: true,
    checkErrors: [],
    directCommits: [],
    ...overrides,
  };
}

/** Repo ohne cwk.json auf main. */
function unbound(name: string): RepoState {
  const state = repo({ name });
  delete state.pin;
  return state;
}

const day = (n: number, time = '04:00') => {
  const date = new Date(Date.UTC(2026, 11, 1 + n));
  return `${date.toISOString().slice(0, 10)}T${time}:00Z`;
};

const run = (repos: RepoState[], now: string) => evaluateStatus({ repos, now, latest: LATEST });

describe('cwk status: Erinnerung an offene Sync-PRs (AK-26)', () => {
  const open = (lastReminder?: string) =>
    repo({ syncPr: { number: 5, createdAt: day(0, '10:00'), ...(lastReminder ? { lastReminder } : {}) } });

  it('ist am Tag 13 grün und am Tag 14 rot mit Erinnerung', () => {
    expect(run([open()], day(13))).toMatchObject({ errors: [], reminders: [] });
    const result = run([open()], day(14));
    expect(result.errors).toEqual(['demo: Sync-PR #5 seit 14 Tagen offen (Erinnerung)']);
    expect(result.reminders).toEqual([{ repo: 'demo', pr: 5, date: day(14).slice(0, 10) }]);
  });

  it('erinnert danach wöchentlich: Tag 20 grün, Tag 21 rot', () => {
    expect(run([open(day(14).slice(0, 10))], day(20)).errors).toEqual([]);
    expect(run([open(day(14).slice(0, 10))], day(21)).errors).toEqual([
      'demo: Sync-PR #5 seit 21 Tagen offen (Erinnerung)',
    ]);
  });

  it('zählt Kalendertage, auch wenn der Lauf Stunden später oder kurz nach Mitternacht startet', () => {
    const late = repo({ syncPr: { number: 5, createdAt: day(0, '23:50') } });
    expect(run([late], day(14, '00:05')).errors).toHaveLength(1);
    expect(run([late], day(13, '23:59')).errors).toEqual([]);
  });

  it('holt eine ausgefallene Erinnerung am nächsten Lauf nach und zählt ab dann eine Woche', () => {
    expect(run([open()], day(16)).reminders).toEqual([{ repo: 'demo', pr: 5, date: day(16).slice(0, 10) }]);
    expect(run([open(day(16).slice(0, 10))], day(21)).errors).toEqual([]);
    expect(run([open(day(16).slice(0, 10))], day(23)).errors).toHaveLength(1);
  });
});

describe('cwk status: Soll-Menge und Installation der Schreib-App (AK-7, AK-19)', () => {
  it('ist rot für ein öffentliches Projekt-Repo ohne Installation', () => {
    expect(run([repo({ installed: false })], day(1)).errors).toEqual([
      'demo: öffentlich, aber nicht in der Installation von codeslage-cwk',
    ]);
  });

  it('ist rot für ein privates Repo mit Installation und grün ohne', () => {
    expect(run([repo({ visibility: 'private', installed: true })], day(1)).errors).toEqual([
      'demo: privat, aber in der Installation von codeslage-cwk (P1)',
    ]);
    expect(run([repo({ visibility: 'private', installed: false })], day(1)).errors).toEqual([]);
  });

  it('ist rot für ein Repo ohne cwk.json', () => {
    expect(run([unbound('demo')], day(1)).errors).toEqual(['demo: nicht angebunden, cwk.json fehlt']);
  });
});

describe('cwk status: Prüfung von außen und private Repos (AK-4, AK-9)', () => {
  it('meldet Fehler aus cwk check gegen main, z. B. entkernte CI-Datei oder Pin aus einem Fork', () => {
    const errors = ['.github/workflows/ci.yml: weicht vom CWK-Stand ab (Modus exact)', 'Pin nicht in werkstatt/main'];
    expect(run([repo({ checkErrors: errors })], day(1)).errors).toEqual(errors.map((error) => `demo: ${error}`));
  });

  it('meldet in privaten Repos jeden Commit auf main ohne PR', () => {
    const result = run([repo({ visibility: 'private', installed: false, directCommits: ['1234567'] })], day(1));
    expect(result.errors).toEqual(['demo: Commit 1234567 auf main ohne PR (P1)']);
  });

  it('ist rot, wenn ein privates Repo ohne offenen Sync-PR 14 Tage hinter dem neuesten Stand liegt', () => {
    const behind = repo({ visibility: 'private', installed: false, behindSince: day(0, '12:00') });
    expect(run([behind], day(13)).errors).toEqual([]);
    expect(run([behind], day(14)).errors).toEqual(['demo: liegt seit 14 Tagen hinter dem neuesten CWK-Stand (P5)']);
    const withPr = repo({
      visibility: 'private',
      installed: false,
      behindSince: day(0),
      syncPr: { number: 2, createdAt: day(10) },
    });
    expect(run([withPr], day(14)).errors).toEqual([]);
  });
});

describe('cwk status: Übersicht (AK-10)', () => {
  it('zeigt je Repo Stand, Rückstand, offenen Sync-PR und Datum der Sperrliste', () => {
    const repos = [
      repo({ name: 'cwk-sample', pin: LATEST, blocklistDate: '2026-11-27' }),
      repo({ name: 'quiz', behindSince: day(2), syncPr: { number: 9, createdAt: day(3, '08:00') } }),
      unbound('neu'),
    ];
    expect(renderOverview(run(repos, day(5)))).toBe(
      [
        '| Repo | Sichtbarkeit | CWK-Stand | Rückstand | Sync-PR | Sperrliste |',
        '| --- | --- | --- | --- | --- | --- |',
        '| cwk-sample | öffentlich | bbbbbbb | aktuell | – | 2026-11-27 |',
        '| quiz | öffentlich | aaaaaaa | 3 Tage | #9 seit 2026-12-04 | fehlt |',
        '| neu | öffentlich | nicht angebunden | – | – | fehlt |',
        '',
      ].join('\n'),
    );
  });
});

// Review PR-4a, Befunde 1, 4, 6: ein kaputtes Repo stoppt den Lauf nicht; Ungültiges im Zustand wird abgelehnt.
describe('cwk status: Fehler einzelner Repos und Zustand', () => {
  it('meldet ein Repo, dessen Daten nicht lesbar waren, und bewertet die übrigen weiter', () => {
    const broken = { ...unbound('kaputt'), failure: 'Daten nicht lesbar: cwk.json ungültig' };
    const result = run([broken, repo({ installed: false })], day(1));
    expect(result.errors).toEqual([
      'kaputt: Daten nicht lesbar: cwk.json ungültig',
      'demo: öffentlich, aber nicht in der Installation von codeslage-cwk',
    ]);
  });

  it('zeigt bei einem nicht angebundenen Repo auch Installation und Commits ohne PR', () => {
    const state = { ...unbound('neu'), visibility: 'private' as const, installed: true, directCommits: ['abc1234'] };
    expect(run([state], day(1)).errors).toEqual([
      'neu: nicht angebunden, cwk.json fehlt',
      'neu: privat, aber in der Installation von codeslage-cwk (P1)',
      'neu: Commit abc1234 auf main ohne PR (P1)',
    ]);
  });

  // Nachreview PR-4a, Befund 1: auch ohne cwk.json geht die Meldung zum Force-Push nicht verloren.
  it('meldet bei einem nicht angebundenen Repo auch ein neu geschriebenes main', () => {
    const rewritten = 'main wurde seit dem letzten Lauf (aaaaaaa) neu geschrieben, z. B. per Force-Push (P1)';
    const state = { ...unbound('neu'), visibility: 'private' as const, installed: false, checkErrors: [rewritten] };
    expect(run([state], day(1)).errors).toEqual(['neu: nicht angebunden, cwk.json fehlt', `neu: ${rewritten}`]);
  });

  // Nachreview PR-4a, Befund 3: ein Pin aus einem Fork ist in der Übersicht nicht „aktuell“.
  it('zeigt bei einem Pin außerhalb von werkstatt/main den Rückstand als unbekannt', () => {
    const fork = repo({ checkErrors: ['Pin aaaaaaa liegt nicht in werkstatt/main (z. B. aus einem Fork)'] });
    expect(renderOverview(run([fork], day(1)))).toContain('| demo | öffentlich | aaaaaaa | unbekannt |');
  });

  it('gibt den geprüften Stand von main je privatem Repo für den nächsten Lauf zurück', () => {
    const state = repo({ visibility: 'private', installed: false, mainSha: 'f'.repeat(40) });
    expect(run([state, repo({ name: 'offen' })], day(1)).checked).toEqual({ demo: 'f'.repeat(40) });
  });

  it('liest den Zustand und lehnt Ungültiges mit Pfad ab', () => {
    expect(parseState(undefined, 'state.json')).toEqual({ reminders: {}, checked: {} });
    const valid = JSON.stringify({ reminders: { 'quiz#9': '2026-12-04' }, checked: { internal: 'a'.repeat(40) } });
    expect(parseState(valid, 'state.json')).toEqual(JSON.parse(valid));
    for (const text of [
      '{"reminders": {"quiz#9": "x"}, "checked": {}}',
      '[]',
      '{"reminders": {}, "checked": {"x": "kein-sha"}}',
    ]) {
      expect(() => parseState(text, 'state.json')).toThrow('state.json: ungültig');
    }
    expect(() => parseState('{', 'state.json')).toThrow('state.json: kein gültiges JSON');
  });
});
