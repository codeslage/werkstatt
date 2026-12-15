import { describe, expect, it } from 'vitest';
import type { ApprovedPost } from '../src/approved.ts';
import type { PublishResult } from '../src/linkedin.ts';
import { publish, type PublishContext } from '../src/publish.ts';
import { RaceError, type Entries, type LoadedState } from '../src/state.ts';
import { validPost, withField } from './fixtures.ts';

const APPROVED = new Date('2026-12-09T10:00:00+01:00');
const EVENING = new Date('2026-12-09T19:00:05+01:00');

function post(id: string, publishAt: string | undefined, approvedAt = APPROVED, body = 'Text des Posts'): ApprovedPost {
  let text = withField(validPost, 'id', `id: ${id}`);
  text = withField(text, 'publish_at', publishAt === undefined ? undefined : `publish_at: ${publishAt}`);
  return { path: `content/posts/${id}.md`, text: text.replace('Text des Posts', body), approvedAt };
}

/** State branch, LinkedIn and public check stood in for; `sent` records every call to LinkedIn. */
function world(answers: PublishResult[] = [], entries: Entries = {}) {
  const store = { loaded: { entries } as LoadedState, saves: 0 };
  const sent: string[] = [];
  const context = (posts: ApprovedPost[], now = EVENING, overrides: Partial<PublishContext> = {}): PublishContext => ({
    posts,
    now,
    store: {
      load: () => store.loaded,
      save: (_loaded, next) => {
        store.saves += 1;
        store.loaded = { entries: next, head: String(store.saves) };
        return store.loaded;
      },
    },
    send: (text) => {
      sent.push(text);
      return Promise.resolve(answers.shift() ?? { kind: 'ok', id: `urn:li:share:${String(sent.length)}`, link: 'l' });
    },
    publicCheck: () => [],
    ...overrides,
  });
  return { store, sent, context };
}

const A = '2026-12-09-a';
const AT_7 = '2026-12-09T19:00:00+01:00';

describe('content publish: Erfolg und Fälligkeit (AK-8, AK-9)', () => {
  it('veröffentlicht einen fälligen Post und vermerkt Kennung und Link', async () => {
    const { store, sent, context } = world([{ kind: 'ok', id: 'urn:li:share:9', link: 'https://x/9/' }]);
    expect(await publish(context([post(A, AT_7)]))).toEqual({ errors: [], published: [`${A}: https://x/9/`] });
    expect(sent).toEqual(['Text des Posts']);
    expect(store.loaded.entries[A]).toEqual({
      zustand: 'veroeffentlicht',
      am: EVENING.toISOString(),
      kennung: 'urn:li:share:9',
      link: 'https://x/9/',
    });
    expect(store.saves).toBe(2);
  });

  it('postet nichts vor dem Zeitpunkt und nichts zweimal', async () => {
    const { sent, context } = world();
    await publish(context([post(A, AT_7)], new Date('2026-12-09T18:59:00+01:00')));
    expect(sent).toEqual([]);
    await publish(context([post(A, AT_7)]));
    await publish(context([post(A, AT_7)], new Date('2026-12-09T19:15:00+01:00')));
    expect(sent).toHaveLength(1);
  });

  it('meldet einen ungültigen Post auf main und macht mit den anderen weiter', async () => {
    const { sent, context } = world();
    const broken = { path: 'content/posts/kaputt.md', text: 'kein Frontmatter', approvedAt: APPROVED };
    const report = await publish(context([broken, post(A, AT_7)]));
    expect(report.errors).toEqual(['content/posts/kaputt.md: Frontmatter fehlt (Datei beginnt nicht mit ---)']);
    expect(sent).toHaveLength(1);
  });
});

describe('content publish: Fehler (AK-11, AK-13)', () => {
  const rejected401: PublishResult = { kind: 'rejected', reason: 'HTTP 401: Zugang abgelaufen oder ungültig' };

  it('trägt bei 401 fehlgeschlagen ein und versucht es im nächsten Lauf neu', async () => {
    const { store, sent, context } = world([rejected401]);
    expect((await publish(context([post(A, AT_7)]))).errors).toEqual([`${A}: fehlgeschlagen: ${rejected401.reason}`]);
    expect(store.loaded.entries[A]?.zustand).toBe('fehlgeschlagen');
    expect((await publish(context([post(A, AT_7)], new Date('2026-12-09T19:15:00+01:00')))).errors).toEqual([]);
    expect(sent).toHaveLength(2);
    expect(store.loaded.entries[A]?.zustand).toBe('veroeffentlicht');
  });

  it('macht fehlgeschlagen nur einmal rot je Grund', async () => {
    const forbidden: PublishResult = { kind: 'rejected', reason: 'HTTP 403: Recht fehlt' };
    const { context } = world([rejected401, rejected401, forbidden]);
    const run = async (): Promise<string[]> => (await publish(context([post(A, AT_7)]))).errors;
    expect(await run()).toHaveLength(1);
    expect(await run()).toEqual([]);
    expect(await run()).toEqual([`${A}: fehlgeschlagen: HTTP 403: Recht fehlt`]);
  });

  it('lässt einen unklaren Ausgang in Arbeit und macht jeden weiteren Lauf rot, ohne neu zu senden', async () => {
    const { store, sent, context } = world([{ kind: 'unclear', reason: 'HTTP 503: ' }]);
    expect((await publish(context([post(A, AT_7)]))).errors).toEqual([
      `${A}: Ausgang unklar (HTTP 503: ), bleibt in Arbeit; klären nach docs/runbooks/linkedin-zugang.md`,
    ]);
    expect(store.loaded.entries[A]?.zustand).toBe('in-arbeit');
    expect((await publish(context([post(A, AT_7)]))).errors).toEqual([
      `${A}: in Arbeit seit ${EVENING.toISOString()}, Ausgang unklar; klären nach docs/runbooks/linkedin-zugang.md`,
    ]);
    expect(sent).toHaveLength(1);
  });
});

describe('content publish: Fehler mehrerer Posts und Wettlauf (AK-11, AK-13)', () => {
  const rejected401: PublishResult = { kind: 'rejected', reason: 'HTTP 401: Zugang abgelaufen oder ungültig' };

  it('lässt einen Fehler bei einem Post die anderen nicht aufhalten', async () => {
    const { sent, context } = world([rejected401]);
    const b = post('2026-12-10-b', '2026-12-10T19:00:00+01:00');
    const report = await publish(context([post(A, AT_7), b], new Date('2026-12-10T19:00:00+01:00')));
    expect(report.errors).toHaveLength(1);
    expect(report.published).toEqual(['2026-12-10-b: l']);
    expect(sent).toHaveLength(2);
  });

  it('bricht den Lauf ab, wenn der Vermerk nicht gepusht werden kann (Wettlauf)', async () => {
    const { sent, context } = world();
    const race = context([post(A, AT_7)], EVENING, {
      store: {
        load: () => ({ entries: {} }),
        save: () => {
          throw new RaceError('Zustand: Wettlauf oder Push abgelehnt (content-state), Lauf bricht ab');
        },
      },
    });
    await expect(publish(race)).rejects.toThrow('Wettlauf');
    expect(sent).toEqual([]);
  });
});

describe('content publish: zu spät, Tageslimit, Öffentlich-Prüfung (AK-7, AK-10, AK-19)', () => {
  it('verwirft einen Post, der mehr als 24 h nach dem Zeitpunkt abgenommen wurde, und meldet das nur einmal', async () => {
    const { store, sent, context } = world();
    const late = post(A, AT_7, new Date('2026-12-10T19:01:00+01:00'));
    const now = new Date('2026-12-10T19:15:00+01:00');
    expect((await publish(context([late], now))).errors).toEqual([
      `${A}: verworfen, mehr als 24 h nach dem Zeitpunkt abgenommen`,
    ]);
    expect(store.loaded.entries[A]?.zustand).toBe('verworfen');
    expect((await publish(context([late], now))).errors).toEqual([]);
    expect(sent).toEqual([]);
  });

  it('postet keinen zweiten Post am selben Tag, auch nicht einen ohne Zeitpunkt', async () => {
    const { sent, context } = world();
    await publish(context([post(A, AT_7)]));
    const extra = post('2026-12-09-b', undefined, new Date('2026-12-09T20:00:00+01:00'));
    const report = await publish(context([post(A, AT_7), extra], new Date('2026-12-09T20:00:00+01:00')));
    expect(report.errors).toEqual([`2026-12-09-b: heute ist schon ein Post: ${A}; verschoben`]);
    expect(sent).toHaveLength(1);
  });

  it('meldet die Sperre durch das Tageslimit nur einmal und holt den Post am nächsten Tag um 19:00 nach (P7)', async () => {
    const { store, sent, context } = world();
    await publish(context([post(A, AT_7)]));
    const extra = post('2026-12-09-b', undefined, new Date('2026-12-09T20:00:00+01:00'));
    const posts = [post(A, AT_7), extra];
    expect((await publish(context(posts, new Date('2026-12-09T20:00:00+01:00')))).errors).toHaveLength(1);
    expect(store.loaded.entries['2026-12-09-b']?.zustand).toBe('verschoben');
    expect((await publish(context(posts, new Date('2026-12-09T20:15:00+01:00')))).errors).toEqual([]);
    expect((await publish(context(posts, new Date('2026-12-10T15:00:00+01:00')))).published).toEqual([]);
    expect((await publish(context(posts, new Date('2026-12-10T19:00:00+01:00')))).published).toEqual([
      '2026-12-09-b: l',
    ]);
    expect(sent).toHaveLength(2);
  });

  it('postet nichts mit Treffer der Öffentlich-Prüfung', async () => {
    const { store, sent, context } = world();
    const report = await publish(
      context([post(A, AT_7)], EVENING, { publicCheck: () => ['post.md:15: E-Mail-Adresse'] }),
    );
    expect(report.errors).toEqual([`${A}: oeffentlich: post.md:15: E-Mail-Adresse`]);
    expect(sent).toEqual([]);
    expect(store.saves).toBe(0);
  });
});

describe('content publish: Fehler bleiben beim einzelnen Post (Review T-12 bis T-14)', () => {
  it('verwirft einen abgelehnten Post, der nach Korrektur zu spät neu abgenommen wurde, und postet die anderen (Review T-12 bis T-14)', async () => {
    const { store, sent, context } = world([{ kind: 'rejected', reason: 'HTTP 422: Inhalt abgelehnt' }]);
    await publish(context([post(A, AT_7)]));
    const corrected = post(A, AT_7, new Date('2026-12-10T20:00:00+01:00'));
    const b = post('2026-12-11-b', '2026-12-11T19:00:00+01:00');
    const report = await publish(context([corrected, b], new Date('2026-12-11T19:00:00+01:00')));
    expect(report.errors).toEqual([`${A}: verworfen, mehr als 24 h nach dem Zeitpunkt abgenommen`]);
    expect(report.published).toEqual(['2026-12-11-b: l']);
    expect(store.loaded.entries[A]?.zustand).toBe('verworfen');
    expect(sent).toHaveLength(2);
  });

  it('meldet einen unerwarteten Fehler bei einem Post mit seiner ID und macht mit den anderen weiter', async () => {
    const { sent, context } = world();
    let calls = 0;
    const flaky = context(
      [post(A, AT_7), post('2026-12-10-b', '2026-12-10T19:00:00+01:00')],
      new Date('2026-12-10T19:00:00+01:00'),
      {
        publicCheck: () => {
          calls += 1;
          if (calls === 1) throw new Error('Scan kaputt');
          return [];
        },
      },
    );
    const report = await publish(flaky);
    expect(report.errors).toEqual([`${A}: Scan kaputt`]);
    expect(sent).toHaveLength(1);
  });

  it('postet einen heute verschobenen Post auch dann nicht mehr heute, wenn der Tag wieder frei wird (Review P6/P7)', async () => {
    const { store, sent, context } = world([{ kind: 'unclear', reason: 'HTTP 503: ' }]);
    await publish(context([post(A, AT_7)]));
    const b = post('2026-12-09-b', undefined, new Date('2026-12-09T19:30:00+01:00'));
    await publish(context([b, post(A, AT_7)], new Date('2026-12-09T19:30:00+01:00')));
    expect(store.loaded.entries['2026-12-09-b']?.zustand).toBe('verschoben');
    store.loaded = {
      entries: {
        ...store.loaded.entries,
        [A]: { zustand: 'fehlgeschlagen', am: EVENING.toISOString(), grund: 'von Hand geklärt' },
      },
    };
    const report = await publish(context([b, post(A, AT_7)], new Date('2026-12-09T20:00:00+01:00')));
    expect(report.published).toEqual([`${A}: l`]);
    expect(store.loaded.entries['2026-12-09-b']?.zustand).toBe('verschoben');
    expect(sent).toHaveLength(2);
  });
});
