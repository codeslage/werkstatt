import { describe, expect, it, vi } from 'vitest';

// Plan 05, T-22/T-23 (AK-10, AK-16, AK-22, AK-26) und T-28 (AK-11, AK-15): die Workflows in codeslage/platform. Jeder läuft nach Zeitplan und per
// Dispatch, hat den Eingang simulate_failure als ersten Schritt, pinnt fremde Actions auf einen Commit und nimmt den
// CWK aus werkstatt/main; der letzte echte Lauf (ohne simulate_failure) ist grün. Läuft auf Anforderung mit
// GITHUB_TOKEN des Inhabers (gh auth token), weil platform privat ist.

// Mehrere API-Aufrufe je Test.
vi.setConfig({ testTimeout: 60_000 });

const REPO = 'codeslage/platform';
const WORKFLOWS = ['sync.yml', 'status.yml', 'history.yml', 'portal.yml'];
const SIMULATE_STEP = 'Absichtlicher Fehlschlag';

async function github(path: string, accept = 'application/vnd.github+json'): Promise<unknown> {
  const headers: Record<string, string> = { Accept: accept };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const response = await fetch(`https://api.github.com${path}`, { headers, signal: AbortSignal.timeout(15_000) });
  if (!response.ok) throw new Error(`GitHub ${path}: HTTP ${response.status}`);
  return accept.endsWith('raw') ? response.text() : response.json();
}

/** Antworten nur in der erwarteten Form verwenden (Artikel VII). */
function list<T>(value: unknown, key: string): T[] {
  const items = (value as Record<string, unknown> | null)?.[key];
  if (!Array.isArray(items)) throw new Error(`Unerwartete Antwort von GitHub: ${key}`);
  return items as T[];
}

const workflow = async (name: string) =>
  String(await github(`/repos/${REPO}/contents/.github/workflows/${name}`, 'application/vnd.github.raw'));

interface Run {
  id: number;
  conclusion: string | null;
  status: string;
}

/** Der letzte abgeschlossene Lauf ohne simulate_failure: Schritt übersprungen oder (ältere Läufe) noch nicht vorhanden. */
async function lastRealRun(name: string): Promise<Run | undefined> {
  const runs = list<Run>(await github(`/repos/${REPO}/actions/workflows/${name}/runs?per_page=10`), 'workflow_runs');
  for (const run of runs.filter((item) => item.status === 'completed')) {
    const jobs = list<{ steps: { name: string; conclusion: string }[] }>(
      await github(`/repos/${REPO}/actions/runs/${run.id}/jobs`),
      'jobs',
    );
    const simulate = jobs.flatMap((job) => job.steps).find((step) => step.name === SIMULATE_STEP);
    if (simulate === undefined || simulate.conclusion === 'skipped') return run;
  }
  return undefined;
}

describe.each(WORKFLOWS)('platform: %s (T-22, T-28)', (name) => {
  it('läuft nach Zeitplan und per Dispatch mit dem Eingang simulate_failure als erstem Schritt', async () => {
    const text = await workflow(name);
    expect(text).toMatch(/^ {2}schedule:\n {4}- cron: '[\d* ]+'$/m);
    expect(text).toMatch(
      /workflow_dispatch:\n {4}inputs:\n {6}simulate_failure:\n {8}description: .+\n {8}type: boolean\n {8}default: false\n/,
    );
    expect(text).toMatch(
      /steps:\n {6}- name: Absichtlicher Fehlschlag\n {8}if: inputs\.simulate_failure\n {8}run: .*&& exit 1\n/,
    );
  });

  it('pinnt jede fremde Action auf einen Commit und nimmt den CWK aus werkstatt/main', async () => {
    const text = await workflow(name);
    const uses = [...text.matchAll(/uses: (\S+)/g)].map((match) => match[1] ?? '');
    expect(uses.filter((ref) => !/@[0-9a-f]{40}$/.test(ref))).toEqual([]);
    expect(text).toMatch(/repository: codeslage\/werkstatt\n {10}ref: main\n/);
  });

  it('war im letzten echten Lauf grün', async () => {
    expect((await lastRealRun(name))?.conclusion).toBe('success');
  });
});

// Plan 05, T-32 (AK-10, AK-11): die interne Site kommt aus eigenen Ordnern und erst nach dem öffentlichen Upload,
// damit nichts Internes in den öffentlichen Build gerät.
describe('platform: portal.yml baut die interne Site (T-32)', () => {
  it('sammelt intern in eigene Ordner, legt die CWK-Übersicht an und lädt nach dem öffentlichen Upload hoch', async () => {
    const text = await workflow('portal.yml');
    expect(text).toMatch(/collect --visibility internal --source \. --out apps\/docs\/content-internal\n/);
    expect(text).toMatch(/contents\/status\.md\?ref=cwk-status/);
    expect(text).toMatch(/DOCS_CONTENT_DIR: .*\/content-internal\n/);
    expect(text).toMatch(/DOCS_OUT_DIR: \.\/dist-internal\n/);
    const publicUpload = text.indexOf('run: pnpm run deploy\n');
    const internalCollect = text.indexOf('--visibility internal');
    expect(publicUpload).toBeGreaterThan(0);
    expect(internalCollect).toBeGreaterThan(publicUpload);
    expect(text.indexOf('run: pnpm run deploy:internal\n')).toBeGreaterThan(internalCollect);
  });
});
