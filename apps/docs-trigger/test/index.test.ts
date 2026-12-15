import { afterEach, beforeEach, describe, expect, it, vi, type Mock } from 'vitest';
import worker from '../src/index.js';
import { SECRET, SHA, push, webhook } from './helpers.ts';

// Plan 05, T-36 (AK-7, AK-12): Der Worker prüft Signatur und Nutzdaten, filtert nach Branch und Pfaden und startet
// portal.yml bzw. sync.yml in platform. Er protokolliert keine Nutzdaten (Artikel VIII, XVI).

const ENV = { WEBHOOK_SECRET: SECRET, GITHUB_TOKEN: 'test-token' };
const DISPATCH = 'https://api.github.com/repos/codeslage/platform/actions/workflows';
const MANIFEST = `https://raw.githubusercontent.com/codeslage/werkstatt/${SHA}/cwk/manifest.json`;
const MANIFEST_BODY = JSON.stringify({
  files: [{ source: 'CONSTITUTION.md' }, { source: 'docs/prozess/governance.md' }],
});

let fetchMock: Mock<typeof fetch>;
let logs: string[];

/** Fetch-Attrappe: Manifest aus werkstatt und Dispatch-API von GitHub; `dispatchStatus` steuert die Antwort. */
function stubFetch(dispatchStatus = 204, manifest = MANIFEST_BODY): void {
  fetchMock = vi.fn(async (input: string | URL | Request) => {
    const url = input instanceof Request ? input.url : String(input);
    if (url === MANIFEST) return new Response(manifest, { status: 200 });
    if (url.startsWith(DISPATCH)) return new Response(null, { status: dispatchStatus });
    return new Response('not found', { status: 404 });
  });
  vi.stubGlobal('fetch', fetchMock);
}

/** Gestartete Workflows in der Reihenfolge der Aufrufe. */
function dispatched(): string[] {
  return fetchMock.mock.calls
    .map(([input]) => String(input))
    .filter((url) => url.startsWith(DISPATCH))
    .map((url) => url.slice(DISPATCH.length + 1).replace('/dispatches', ''));
}

beforeEach(() => {
  stubFetch();
  logs = [];
  for (const level of ['log', 'info', 'warn', 'error', 'debug'] as const) {
    vi.spyOn(console, level).mockImplementation((...args: unknown[]) => {
      logs.push(args.map(String).join(' '));
    });
  }
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('Ablehnung', () => {
  it('lehnt andere Methoden als POST ab', async () => {
    const response = await worker.fetch(new Request('https://docs-trigger.codeslage.de/'), ENV);
    expect(response.status).toBe(405);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('lehnt eine ungültige Signatur mit 401 ab und startet nichts', async () => {
    const request = webhook(push('quiz', ['docs/a.md']), { signature: `sha256=${'0'.repeat(64)}` });
    expect((await worker.fetch(request, ENV)).status).toBe(401);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('lehnt eine fehlende Signatur mit 401 ab', async () => {
    const request = webhook(push('quiz', ['docs/a.md']), { signature: null });
    expect((await worker.fetch(request, ENV)).status).toBe(401);
  });

  it.each([
    ['kein JSON', '{kaputt'],
    ['ungültiges Schema', { ref: 'refs/heads/main' }],
  ])('lehnt ungültige Nutzdaten mit 400 ab: %s', async (_, payload) => {
    expect((await worker.fetch(webhook(payload), ENV)).status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('Filter', () => {
  it('beantwortet ping ohne Lauf', async () => {
    const response = await worker.fetch(webhook({ zen: 'x' }, { event: 'ping' }), ENV);
    expect(response.status).toBe(204);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('ignoriert fremde Branches', async () => {
    const response = await worker.fetch(webhook(push('quiz', ['docs/a.md'], 'refs/heads/feature/x')), ENV);
    expect(response.status).toBe(204);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('ignoriert Pfade ohne Doku', async () => {
    const response = await worker.fetch(webhook(push('quiz', ['src/a.ts', 'package.json'])), ENV);
    expect(response.status).toBe(204);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('Start in platform', () => {
  it('startet portal.yml bei Doku in einem Projekt-Repo', async () => {
    const response = await worker.fetch(webhook(push('quiz', ['docs/a.md'])), ENV);
    expect(response.status).toBe(202);
    expect(dispatched()).toEqual(['portal.yml']);
    const [, init] = fetchMock.mock.calls.find(([url]) => String(url).startsWith(DISPATCH)) ?? [];
    expect(init?.method).toBe('POST');
    expect(JSON.parse(String(init?.body))).toEqual({ ref: 'main' });
    expect(new Headers(init?.headers).get('authorization')).toBe('Bearer test-token');
  });

  it('startet sync.yml bei CWK-Pfaden in werkstatt (Manifest im Stand des Pushes)', async () => {
    const response = await worker.fetch(webhook(push('werkstatt', ['CONSTITUTION.md'])), ENV);
    expect(response.status).toBe(202);
    expect(fetchMock.mock.calls.map(([url]) => String(url))).toContain(MANIFEST);
    expect(dispatched()).toEqual(['sync.yml']);
  });

  it('startet beide bei einer CWK-Datei, die zugleich Doku ist', async () => {
    await worker.fetch(webhook(push('werkstatt', ['docs/prozess/governance.md'])), ENV);
    expect(dispatched().sort()).toEqual(['portal.yml', 'sync.yml']);
  });

  it('startet keinen Sync bei CWK-Pfaden in einem Projekt-Repo', async () => {
    await worker.fetch(webhook(push('quiz', ['CONSTITUTION.md'])), ENV);
    expect(dispatched()).toEqual([]);
  });

  it('startet bei möglicherweise gekürzter Commit-Liste beide Läufe für werkstatt, ohne das Manifest zu lesen', async () => {
    const payload = push('werkstatt', ['src/a.ts']);
    payload.commits = Array.from({ length: 2048 }, () => ({ added: [], modified: ['src/a.ts'], removed: [] }));
    await worker.fetch(webhook(payload), ENV);
    expect(dispatched().sort()).toEqual(['portal.yml', 'sync.yml']);
    expect(fetchMock.mock.calls.map(([url]) => String(url))).not.toContain(MANIFEST);
  });

  it('meldet einen Fehler der Dispatch-API mit 502', async () => {
    stubFetch(403);
    expect((await worker.fetch(webhook(push('quiz', ['docs/a.md'])), ENV)).status).toBe(502);
  });

  it('startet portal.yml auch, wenn das Manifest nicht lesbar ist, und meldet den Fehler mit 502', async () => {
    stubFetch(204, '{kaputt');
    const response = await worker.fetch(webhook(push('werkstatt', ['docs/runbooks/a.md'])), ENV);
    expect(dispatched()).toEqual(['portal.yml']);
    expect(response.status).toBe(502);
  });

  it('meldet ein ungültiges Manifest mit 502 und startet nichts', async () => {
    stubFetch(204, '{"files":"x"}');
    expect((await worker.fetch(webhook(push('werkstatt', ['CONSTITUTION.md'])), ENV)).status).toBe(502);
    expect(dispatched()).toEqual([]);
  });
});

describe('Log ohne Nutzdaten', () => {
  it('schreibt je Anfrage nur Ergebnis, nie Pfade, Ref, Nachricht oder Personendaten', async () => {
    const payload = push('quiz', ['docs/geheimer-pfad.md']);
    await worker.fetch(webhook(payload), ENV);
    await worker.fetch(webhook(push('quiz', ['docs/geheimer-pfad.md'], 'refs/heads/geheimer-branch')), ENV);
    await worker.fetch(webhook(payload, { signature: `sha256=${'0'.repeat(64)}` }), ENV);
    await worker.fetch(webhook('{kaputt geheim'), ENV);
    stubFetch(500);
    await worker.fetch(webhook(payload), ENV);

    expect(logs).toHaveLength(5);
    const text = logs.join('\n');
    for (const secret of ['geheim', 'person-x', '@', 'refs/heads', 'test-token', SECRET, SHA]) {
      expect(text).not.toContain(secret);
    }
    for (const line of logs) expect(Object.keys(JSON.parse(line))).toContain('result');
  });
});
