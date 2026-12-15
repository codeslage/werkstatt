import { describe, expect, it } from 'vitest';
import { checkOnePerDay, isDue, isTooLate, suggestSlot, type PlannedPost } from '../src/schedule.ts';

const MORNING = new Date('2026-12-08T10:00:00+01:00'); // Dienstag
const planned = (id: string, publishAt?: string, status = 'geplant'): PlannedPost =>
  publishAt === undefined ? { id, status } : { id, status, publishAt };

describe('Höchstens ein Post pro Tag (AK-19, AK-12)', () => {
  const others = [planned('2026-12-09-a', '2026-12-09T19:00:00+01:00')];

  it('lehnt einen zweiten Post am selben Tag ab, auch zu anderer Uhrzeit', () => {
    expect(checkOnePerDay(planned('2026-12-09-b', '2026-12-09T21:30:00+01:00'), others, MORNING)).toEqual([
      'Am 2026-12-09 ist schon ein Post: 2026-12-09-a',
    ]);
  });

  it('lehnt auch das Verschieben auf einen belegten Tag ab, nicht aber innerhalb des eigenen Tages', () => {
    const all = [...others, planned('2026-12-10-b', '2026-12-10T19:00:00+01:00')];
    expect(checkOnePerDay(planned('2026-12-10-b', '2026-12-09T20:00:00+01:00'), all, MORNING)).toHaveLength(1);
    expect(checkOnePerDay(planned('2026-12-09-a', '2026-12-09T21:00:00+01:00'), all, MORNING)).toEqual([]);
  });

  it('zählt einen Post ohne Zeitpunkt für den Tag der Prüfung', () => {
    const today = [planned('2026-12-08-a', '2026-12-08T19:00:00+01:00')];
    expect(checkOnePerDay(planned('2026-12-08-b'), today, MORNING)).toHaveLength(1);
    expect(checkOnePerDay(planned('2026-12-09-b'), [], MORNING)).toEqual([]);
  });

  it('zählt veröffentlichte Posts mit, zurückgezogene nicht (Rückzug, AK-12)', () => {
    const published: PlannedPost = { id: 'alt', status: 'veroeffentlicht', publishedAt: '2026-12-09T18:02:00+01:00' };
    expect(checkOnePerDay(planned('neu', '2026-12-09T20:00:00+01:00'), [published], MORNING)).toHaveLength(1);
    const withdrawn = planned('2026-12-09-a', '2026-12-09T19:00:00+01:00', 'zurueckgezogen');
    expect(checkOnePerDay(planned('neu', '2026-12-09T20:00:00+01:00'), [withdrawn], MORNING)).toEqual([]);
  });

  it('vergleicht Tage nach deutscher Zeit, nicht nach UTC', () => {
    // 00:30 Uhr deutscher Zeit am 9.12. ist in UTC noch der 8.12.
    const justAfterMidnight = new Date('2026-12-09T00:30:00+01:00');
    const taken = [planned('abend', '2026-12-09T19:00:00+01:00')];
    expect(checkOnePerDay(planned('ohne-zeit'), taken, justAfterMidnight)).toHaveLength(1);
  });

  it('lässt einen zurückgezogenen Post unabhängig vom Tag durch (AK-12)', () => {
    const replacement = [planned('ersatz', '2026-12-09T20:00:00+01:00')];
    const withdrawn = planned('2026-12-09-a', '2026-12-09T19:00:00+01:00', 'zurueckgezogen');
    expect(checkOnePerDay(withdrawn, replacement, MORNING)).toEqual([]);
  });

  it('nennt einen veröffentlichten Post als belegend', () => {
    const published: PlannedPost = { id: 'alt', status: 'veroeffentlicht', publishedAt: '2026-12-09T18:02:00+01:00' };
    expect(checkOnePerDay(planned('neu', '2026-12-09T20:00:00+01:00'), [published], MORNING)).toEqual([
      'Am 2026-12-09 ist schon ein Post: alt',
    ]);
  });

  it('erlaubt einen dritten Post in der Woche, wenn der Inhaber den Zeitpunkt selbst setzt', () => {
    const week = [planned('a', '2026-12-08T19:00:00+01:00'), planned('b', '2026-12-09T19:00:00+01:00')];
    expect(checkOnePerDay(planned('c', '2026-12-10T19:00:00+01:00'), week, MORNING)).toEqual([]);
  });
});

describe('Slot-Vorschlag (AK-19)', () => {
  it('schlägt heute 19:00 vor, wenn der Abend frei ist und noch bevorsteht', () => {
    expect(suggestSlot([], MORNING)).toBe('2026-12-08T19:00:00+01:00');
  });

  it('nimmt den nächsten Tag, wenn 19:00 vorbei ist oder der Tag belegt', () => {
    expect(suggestSlot([], new Date('2026-12-08T19:30:00+01:00'))).toBe('2026-12-09T19:00:00+01:00');
    expect(suggestSlot([planned('a', '2026-12-08T20:00:00+01:00')], MORNING)).toBe('2026-12-09T19:00:00+01:00');
  });

  it('springt in die nächste Woche, wenn diese schon zwei Posts hat', () => {
    const week = [planned('a', '2026-12-08T19:00:00+01:00'), planned('b', '2026-12-10T19:00:00+01:00')];
    expect(suggestSlot(week, MORNING)).toBe('2026-12-14T19:00:00+01:00');
  });

  it('zählt zurückgezogene Posts nicht für die Woche', () => {
    const week = [
      planned('a', '2026-12-08T19:00:00+01:00'),
      planned('b', '2026-12-10T19:00:00+01:00', 'zurueckgezogen'),
    ];
    expect(suggestSlot(week, MORNING)).toBe('2026-12-09T19:00:00+01:00');
  });

  it('setzt im Sommer den Versatz der Sommerzeit', () => {
    expect(suggestSlot([], new Date('2026-06-02T09:00:00+02:00'))).toBe('2026-06-02T19:00:00+02:00');
  });

  it('wählt am Tag der Zeitumstellung den richtigen Versatz', () => {
    expect(suggestSlot([], new Date('2026-10-25T09:00:00+02:00'))).toBe('2026-10-25T19:00:00+01:00');
    expect(suggestSlot([], new Date('2026-03-29T09:00:00+01:00'))).toBe('2026-03-29T19:00:00+02:00');
  });
});

describe('Fälligkeit (AK-9)', () => {
  const at = (iso: string): Date => new Date(iso);
  const post = planned('2026-12-09-a', '2026-12-09T19:00:00+01:00');

  it('ist fällig, sobald der Zeitpunkt erreicht ist, nicht vorher', () => {
    const approved = at('2026-12-08T10:00:00+01:00');
    expect(isDue(post, approved, at('2026-12-09T18:59:59+01:00'))).toBe(false);
    expect(isDue(post, approved, at('2026-12-09T19:00:00+01:00'))).toBe(true);
  });

  it('nimmt den späteren von Zeitpunkt und Abnahme', () => {
    const approved = at('2026-12-09T20:00:00+01:00');
    expect(isDue(post, approved, at('2026-12-09T19:30:00+01:00'))).toBe(false);
    expect(isDue(post, approved, at('2026-12-09T20:00:00+01:00'))).toBe(true);
  });

  it('macht einen Post ohne Zeitpunkt mit der Abnahme fällig', () => {
    const approved = at('2026-12-09T11:00:00+01:00');
    expect(isDue(planned('2026-12-09-b'), approved, approved)).toBe(true);
  });

  it('macht nur geplante Posts fällig', () => {
    const approved = at('2026-12-08T10:00:00+01:00');
    const now = at('2026-12-10T19:00:00+01:00');
    expect(isDue({ ...post, status: 'zurueckgezogen' }, approved, now)).toBe(false);
    expect(isDue({ ...post, status: 'veroeffentlicht' }, approved, now)).toBe(false);
  });
});

describe('24-h-Grenze ab Abnahme (AK-10)', () => {
  const post = planned('2026-12-09-a', '2026-12-09T19:00:00+01:00');

  it('lässt 23:59 h nach dem Zeitpunkt zu und verwirft 24:01 h', () => {
    expect(isTooLate(post, new Date('2026-12-10T18:59:00+01:00'))).toBe(false);
    expect(isTooLate(post, new Date('2026-12-10T19:01:00+01:00'))).toBe(true);
  });

  it('misst bei der Abnahme, nicht beim Lauf; ohne Zeitpunkt ist nichts zu spät', () => {
    expect(isTooLate(post, new Date('2026-12-08T10:00:00+01:00'))).toBe(false);
    expect(isTooLate(planned('2026-12-09-b'), new Date('2027-01-01T10:00:00+01:00'))).toBe(false);
  });
});

describe('Zeitplan des Veröffentlichungs-Laufs deckt das Abendfenster ab (AK-9)', () => {
  // Cron aus dem Plan (content-publish.yml): alle 15 Minuten von 14:00 bis 21:45 UTC.
  const runs = (day: string): Date[] =>
    Array.from({ length: 8 * 4 }, (_, i) => new Date(`${day}T14:00:00Z`).getTime() + i * 15 * 60 * 1000).map(
      (ms) => new Date(ms),
    );
  const firstRunFrom = (time: Date, day: string): number | undefined =>
    runs(day)
      .find((run) => run >= time)
      ?.getTime();

  it.each([
    ['Sommer', '2026-07-01', '+02:00'],
    ['Winter', '2026-12-01', '+01:00'],
  ])('erfasst im %s 16:00 und 22:45 Uhr spätestens nach 15 Minuten', (_season, day, offset) => {
    for (const clock of ['16:00', '22:45']) {
      const time = new Date(`${day}T${clock}:00${offset}`);
      const run = firstRunFrom(time, day);
      expect(run, `${day} ${clock}`).toBeDefined();
      expect((run ?? 0) - time.getTime()).toBeLessThan(15 * 60 * 1000);
    }
  });
});

describe('Nachholen an einem späteren Tag (P7)', () => {
  const post = planned('2026-12-09-a', '2026-12-09T21:30:00+01:00');
  const approved = new Date('2026-12-08T10:00:00+01:00');

  it('holt einen Post an einem späteren Tag frühestens zu seiner Uhrzeit nach', () => {
    expect(isDue(post, approved, new Date('2026-12-10T15:00:00+01:00'))).toBe(false);
    expect(isDue(post, approved, new Date('2026-12-10T21:29:00+01:00'))).toBe(false);
    expect(isDue(post, approved, new Date('2026-12-10T21:30:00+01:00'))).toBe(true);
  });

  it('holt einen Post ohne Zeitpunkt an einem späteren Tag frühestens um 19:00 nach', () => {
    const merged = new Date('2026-12-09T10:00:00+01:00');
    expect(isDue(planned('2026-12-09-b'), merged, new Date('2026-12-09T10:05:00+01:00'))).toBe(true);
    expect(isDue(planned('2026-12-09-b'), merged, new Date('2026-12-10T18:59:00+01:00'))).toBe(false);
    expect(isDue(planned('2026-12-09-b'), merged, new Date('2026-12-10T19:00:00+01:00'))).toBe(true);
  });

  it('nimmt die Uhrzeit in deutscher Zeit, auch über die Zeitumstellung', () => {
    const summer = planned('2026-10-24-a', '2026-10-24T19:00:00+02:00');
    const before = new Date('2026-10-23T10:00:00+02:00');
    expect(isDue(summer, before, new Date('2026-10-26T18:59:00+01:00'))).toBe(false);
    expect(isDue(summer, before, new Date('2026-10-26T19:00:00+01:00'))).toBe(true);
  });
});
