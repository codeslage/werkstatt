import { describe, expect, it } from 'vitest';
import { checkOnePerDay, suggestSlot, type PlannedPost } from '../src/schedule.ts';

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
