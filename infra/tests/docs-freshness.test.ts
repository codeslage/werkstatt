import { afterAll, describe, expect, it } from 'vitest';

// Plan 05, T-39 (AK-12): Eine Änderung an der Doku eines Projekt-Repos ist nach höchstens 15 Minuten auf
// docs.codeslage.de zu sehen. Der Test ändert die Probe-Seite im öffentlichen Probe-Repo cwk-sample per PR (main ist
// geschützt), wartet auf ci-ok, merged und fragt dann die Seite ab, bis die neue Marke erscheint. Der Weg dazwischen ist
// Webhook → Worker docs-trigger → portal.yml in platform. Schreibend, deshalb nur auf Anforderung:
//   DOCS_FRESHNESS=1 GITHUB_TOKEN=$(gh auth token) pnpm test:infra docs-freshness.test.ts
// Die Seite wird bei jedem Lauf überschrieben, nicht neu angelegt; der Probe-Branch wird danach gelöscht.

const REPO = 'codeslage/cwk-sample';
const PAGE = { path: 'docs/webhook-probe.md', url: 'https://docs.codeslage.de/cwk-sample/docs/webhook-probe/' };
const BRANCH_PREFIX = 'docs-freshness/';
const CI_TIMEOUT_MS = 20 * 60_000;
const LIMIT_MS = 15 * 60_000;
const POLL_MS = 20_000;

async function github(method: string, path: string, body?: unknown): Promise<unknown> {
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new Error('GITHUB_TOKEN fehlt (gh auth token)');
  const response = await fetch(`https://api.github.com${path}`, {
    method,
    headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${token}` },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    signal: AbortSignal.timeout(30_000),
  });
  if (response.status >= 300) throw new Error(`GitHub ${method} ${path}: HTTP ${response.status}`);
  const text = await response.text();
  return text === '' ? undefined : (JSON.parse(text) as unknown);
}

/** Antworten nur in der erwarteten Form verwenden (Artikel VII). */
function field<T>(value: unknown, key: string, check: (item: unknown) => boolean): T {
  const item = (value as Record<string, unknown> | null)?.[key];
  if (!check(item)) throw new Error(`Unerwartete Antwort von GitHub: ${key}`);
  return item as T;
}

const isString = (item: unknown): boolean => typeof item === 'string';
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** SHA der Probe-Seite auf main; undefined beim ersten Lauf, wenn es sie noch nicht gibt. */
async function currentSha(): Promise<string | undefined> {
  try {
    return field<string>(await github('GET', `/repos/${REPO}/contents/${PAGE.path}?ref=main`), 'sha', isString);
  } catch (error) {
    if (error instanceof Error && error.message.endsWith('HTTP 404')) return undefined;
    throw error;
  }
}

/** Neuer Branch von main. */
async function createBranch(branch: string): Promise<void> {
  const main = field(await github('GET', `/repos/${REPO}/git/ref/heads/main`), 'object', Boolean);
  await github('POST', `/repos/${REPO}/git/refs`, { ref: `refs/heads/${branch}`, sha: field(main, 'sha', isString) });
}

/** Probe-Seite auf dem Branch schreiben; liefert den SHA des Commits. */
async function commitProbe(branch: string, marker: string): Promise<string> {
  const current = await currentSha();
  const content = `# Webhook-Probe\n\nProbe für die Aktualisierung des Docs-Portals per Webhook: ${marker}\n`;
  const result = await github('PUT', `/repos/${REPO}/contents/${PAGE.path}`, {
    message: `Probe Docs-Aktualisierung ${marker}`,
    content: Buffer.from(content).toString('base64'),
    branch,
    ...(current === undefined ? {} : { sha: current }),
  });
  return field(field(result, 'commit', Boolean), 'sha', isString);
}

/** Wartet, bis der Check ci-ok am Commit fertig ist; nur „success“ erlaubt den Merge. */
async function ciOk(sha: string): Promise<string | null> {
  const deadline = Date.now() + CI_TIMEOUT_MS;
  while (Date.now() < deadline) {
    const runs = field<{ name: string; status: string; conclusion: string | null }[]>(
      await github('GET', `/repos/${REPO}/commits/${sha}/check-runs?check_name=ci-ok`),
      'check_runs',
      Array.isArray,
    );
    const run = runs.find((item) => item.status === 'completed');
    if (run) return run.conclusion;
    await sleep(POLL_MS);
  }
  throw new Error(`ci-ok für ${sha} nicht rechtzeitig fertig`);
}

/** Fragt die Seite ab, bis die Marke erscheint; liefert die Wartezeit oder null nach Ablauf der Grenze. */
async function visibleAfter(marker: string, since: number): Promise<number | null> {
  while (Date.now() - since <= LIMIT_MS) {
    const response = await fetch(`${PAGE.url}?probe=${Date.now()}`, { signal: AbortSignal.timeout(15_000) });
    if (response.ok && (await response.text()).includes(marker)) return Date.now() - since;
    await sleep(POLL_MS);
  }
  return null;
}

describe.skipIf(process.env.DOCS_FRESHNESS !== '1')(`${PAGE.url} (T-39, AK-12)`, () => {
  const stamp = new Date().toISOString().replace(/\D/g, '').slice(0, 14);
  const branch = `${BRANCH_PREFIX}${stamp}`;
  const marker = `probe-${stamp}`;
  let branchCreated = false;

  afterAll(async () => {
    if (branchCreated) await github('DELETE', `/repos/${REPO}/git/refs/heads/${branch}`);
  });

  it(
    'zeigt eine Doku-Änderung nach höchstens 15 Minuten',
    async () => {
      await createBranch(branch);
      // Sofort vormerken: Scheitert der Commit, löscht afterAll den Branch trotzdem (Review PR-7, Befund 4).
      branchCreated = true;
      const sha = await commitProbe(branch, marker);
      const pull = await github('POST', `/repos/${REPO}/pulls`, {
        title: `Probe Docs-Aktualisierung ${marker}`,
        head: branch,
        base: 'main',
        body: 'Probe aus codeslage/werkstatt `infra/tests/docs-freshness.test.ts` (Plan 05, T-39, AK-12).',
      });
      const number = field<number>(pull, 'number', (item) => typeof item === 'number');
      expect(await ciOk(sha), `ci-ok für PR #${number}`).toBe('success');

      await github('PUT', `/repos/${REPO}/pulls/${number}/merge`, { sha, merge_method: 'squash' });
      const merged = Date.now();
      const waited = await visibleAfter(marker, merged);
      console.log(
        `PR #${number} gemergt, Marke ${marker} sichtbar nach ${waited === null ? '–' : `${Math.round(waited / 1000)} s`}`,
      );
      expect(waited, `Marke ${marker} nach 15 Minuten nicht auf ${PAGE.url}`).not.toBeNull();
    },
    CI_TIMEOUT_MS + LIMIT_MS + 5 * 60_000,
  );
});
