// Plan 05, T-36: Aufrufe an GitHub. Das Manifest kommt aus dem öffentlichen werkstatt im Stand des Pushes, damit der
// Filter immer zur aktuellen CWK-Liste passt; gestartet wird per workflow_dispatch mit dem Token des Inhabers (V6).

const PLATFORM = 'https://api.github.com/repos/codeslage/platform/actions/workflows';
const TIMEOUT_MS = 10_000;

/**
 * Quellen aller CWK-Dateien aus cwk/manifest.json von werkstatt; wirft bei Fehler oder ungültigem Inhalt.
 * @param {string} sha
 * @returns {Promise<string[]>}
 */
export async function manifestSources(sha) {
  const url = `https://raw.githubusercontent.com/codeslage/werkstatt/${sha}/cwk/manifest.json`;
  const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!response.ok) throw new Error(`manifest: HTTP ${response.status}`);
  /** @type {unknown} */
  const manifest = await response.json().catch(() => null);
  const files = typeof manifest === 'object' && manifest !== null && 'files' in manifest ? manifest.files : null;
  if (!Array.isArray(files) || files.length === 0) throw new Error('manifest: ungültig');
  return files.map((file) => {
    if (typeof file?.source !== 'string') throw new Error('manifest: ungültige Quelle');
    return file.source;
  });
}

/**
 * Startet einen Workflow in platform auf main; wirft, wenn GitHub ablehnt.
 * @param {string} token
 * @param {string} workflow
 */
export async function dispatch(token, workflow) {
  const response = await fetch(`${PLATFORM}/${workflow}/dispatches`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json',
      'User-Agent': 'codeslage-docs-trigger',
      'X-GitHub-Api-Version': '2022-11-28',
    },
    body: JSON.stringify({ ref: 'main' }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`dispatch ${workflow}: HTTP ${response.status}`);
}
