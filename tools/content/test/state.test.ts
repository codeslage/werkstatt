import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { loadState, parseState, saveState, transition, type Entries } from '../src/state.ts';

const root = mkdtempSync(join(tmpdir(), 'content-state-'));
afterAll(() => {
  rmSync(root, { recursive: true, force: true });
});

const git = (cwd: string, ...args: string[]): string =>
  execFileSync('git', ['-C', cwd, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();

/** A bare origin with `main` and two clones, as two runs of the workflow would see it. */
function setup(name: string): { a: string; b: string } {
  const origin = join(root, `${name}.git`);
  const seed = join(root, `${name}-seed`);
  git(root, 'init', '-q', '--bare', origin);
  git(root, 'init', '-q', '-b', 'main', seed);
  git(seed, '-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-q', '--allow-empty', '-m', 'start');
  git(seed, 'push', '-q', origin, 'main');
  const clone = (dir: string): string => {
    const path = join(root, `${name}-${dir}`);
    git(root, 'clone', '-q', origin, path);
    git(path, 'config', 'user.name', 't');
    git(path, 'config', 'user.email', 't@t');
    return path;
  };
  return { a: clone('a'), b: clone('b') };
}

const NOW = '2026-12-09T19:00:05+01:00';

describe('Zustands-Branch lesen und schreiben (AK-11)', () => {
  it('ist ohne Branch leer und liest nach dem Schreiben denselben Stand, ohne main zu berühren', () => {
    const { a, b } = setup('rund');
    const loaded = loadState(a);
    expect(loaded.entries).toEqual({});
    saveState(a, loaded, { p1: { zustand: 'in-arbeit', am: NOW } }, 'p1: in Arbeit');
    expect(loadState(b).entries).toEqual({ p1: { zustand: 'in-arbeit', am: NOW } });
    expect(git(b, 'rev-list', '--count', 'origin/main')).toBe('1');
  });

  it('bricht bei einem Wettlauf ab: wer veraltet schreibt, scheitert', () => {
    const { a, b } = setup('wettlauf');
    const first = loadState(a);
    const second = loadState(b);
    saveState(a, first, { p1: { zustand: 'in-arbeit', am: NOW } }, 'a');
    expect(() => saveState(b, second, { p1: { zustand: 'in-arbeit', am: NOW } }, 'b')).toThrow(/Zustand: Wettlauf/);
    expect(loadState(b).entries).toEqual({ p1: { zustand: 'in-arbeit', am: NOW } });
  });

  it('verhindert den doppelten Lauf: ein zweiter Vermerk für denselben Post wird abgelehnt', () => {
    const { a, b } = setup('doppelt');
    const first = loadState(a);
    saveState(a, first, transition(first.entries, 'p1', { zustand: 'in-arbeit', am: NOW }), 'a');
    const second = loadState(b);
    expect(() => transition(second.entries, 'p1', { zustand: 'in-arbeit', am: NOW })).toThrow(
      'Zustand p1: in-arbeit → in-arbeit nicht erlaubt',
    );
  });
});

describe('Übergänge (AK-10, AK-11, AK-13)', () => {
  const inWork: Entries = { p1: { zustand: 'in-arbeit', am: NOW } };
  const done = {
    zustand: 'veroeffentlicht',
    am: NOW,
    kennung: 'urn:li:share:1',
    link: 'https://www.linkedin.com/feed/update/urn:li:share:1/',
  } as const;
  const failed = { zustand: 'fehlgeschlagen', am: NOW, grund: '401 Zugang abgelaufen' } as const;

  it('erlaubt neu → in-arbeit oder verworfen, in-arbeit → veröffentlicht oder fehlgeschlagen', () => {
    expect(transition({}, 'p1', { zustand: 'verworfen', am: NOW })).toEqual({ p1: { zustand: 'verworfen', am: NOW } });
    expect(transition(inWork, 'p1', done)).toEqual({ p1: done });
    expect(transition(inWork, 'p1', failed)).toEqual({ p1: failed });
  });

  it('erlaubt verschoben aus neu und fehlgeschlagen, danach einen neuen Versuch (P7)', () => {
    const moved = { zustand: 'verschoben', am: NOW } as const;
    expect(transition({}, 'p1', moved)).toEqual({ p1: moved });
    expect(transition({ p1: failed }, 'p1', moved)).toEqual({ p1: moved });
    expect(transition({ p1: moved }, 'p1', { zustand: 'in-arbeit', am: NOW }).p1?.zustand).toBe('in-arbeit');
    expect(transition({ p1: moved }, 'p1', moved)).toEqual({ p1: moved });
  });

  it('erlaubt nach fehlgeschlagen einen neuen Versuch', () => {
    expect(transition({ p1: failed }, 'p1', { zustand: 'in-arbeit', am: NOW }).p1?.zustand).toBe('in-arbeit');
  });

  it('lehnt alles andere ab, auch ohne Vermerk direkt veröffentlicht', () => {
    expect(() => transition({ p1: done }, 'p1', { zustand: 'in-arbeit', am: NOW })).toThrow(
      'veroeffentlicht → in-arbeit',
    );
    expect(() =>
      transition({ p1: { zustand: 'verworfen', am: NOW } }, 'p1', { zustand: 'in-arbeit', am: NOW }),
    ).toThrow('verworfen → in-arbeit');
    expect(() => transition({}, 'p1', done)).toThrow('neu → veroeffentlicht');
  });

  it('lässt die Einträge anderer Posts unverändert', () => {
    expect(transition({ p2: failed }, 'p1', { zustand: 'in-arbeit', am: NOW })).toEqual({
      p2: failed,
      p1: { zustand: 'in-arbeit', am: NOW },
    });
  });
});

describe('zustand.json wird geprüft, nicht repariert (Artikel VII)', () => {
  it.each([
    ['kein Objekt', '[]', 'zustand.json: kein Objekt'],
    [
      'unbekannter Zustand',
      '{"p1":{"zustand":"irgendwas","am":"x"}}',
      'zustand.json: p1: unbekannter Zustand „irgendwas“',
    ],
    ['fehlendes Feld', '{"p1":{"zustand":"fehlgeschlagen","am":"x"}}', 'zustand.json: p1: Feld grund fehlt'],
    [
      'unbekanntes Feld',
      '{"p1":{"zustand":"verworfen","am":"x","link":"y"}}',
      'zustand.json: p1: unbekanntes Feld link',
    ],
    ['kaputtes JSON', '{', 'zustand.json: kein gültiges JSON'],
    [
      'Zeit kein Datum',
      '{"p1":{"zustand":"verworfen","am":"heute"}}',
      'zustand.json: p1: Feld am ist keine Zeit (ISO 8601)',
    ],
  ])('lehnt %s ab', (_name, json, message) => {
    expect(() => parseState(json)).toThrow(message);
  });
});
