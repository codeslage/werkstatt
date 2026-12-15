// Plan 05, T-36 (AK-7, AK-12): Cloudflare Worker hinter docs-trigger.codeslage.de. Der Organisations-Webhook meldet
// jeden Push; der Worker prüft Signatur und Schema, filtert nach main und relevanten Pfaden und startet portal.yml
// bzw. sync.yml in platform. Ins Log kommen nur Ergebnis und Grund, nie Nutzdaten (Artikel VIII, XVI).

import { dispatch, manifestSources } from './github.js';
import { parsePush } from './push.js';
import { verifySignature } from './signature.js';
import { cwkChanged, docsChanged } from './targets.js';

/**
 * @typedef {object} Env
 * @property {string} WEBHOOK_SECRET Secret des Organisations-Webhooks
 * @property {string} GITHUB_TOKEN Fine-grained Token „docs-trigger“: nur platform, Actions Write
 */

/** @param {Record<string, unknown>} entry */
function log(entry) {
  console.log(JSON.stringify(entry));
}

/**
 * @param {number} status
 * @param {Record<string, unknown>} entry
 */
function reply(status, entry) {
  log(entry);
  return new Response(null, { status });
}

/** @param {string} text @returns {unknown} */
function parseJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    // Kein JSON heißt ungültige Nutzdaten; der Aufrufer lehnt null ab (Artikel VII).
    return null;
  }
}

/**
 * Startet portal.yml, wenn Doku betroffen ist; liefert den Namen oder null.
 * @param {import('./push.js').Push} push
 * @param {Env} env
 */
async function startPortal(push, env) {
  if (!push.truncated && !docsChanged(push.paths)) return null;
  await dispatch(env.GITHUB_TOKEN, 'portal.yml');
  return 'portal.yml';
}

/**
 * Startet sync.yml bei CWK-Pfaden in werkstatt; das Manifest kommt aus dem Stand des Pushes.
 * @param {import('./push.js').Push} push
 * @param {Env} env
 */
async function startSync(push, env) {
  if (push.repo !== 'werkstatt') return null;
  if (!push.truncated && !cwkChanged(push.paths, await manifestSources(push.after))) return null;
  await dispatch(env.GITHUB_TOKEN, 'sync.yml');
  return 'sync.yml';
}

/**
 * Beide Starts laufen getrennt: Ist das Manifest nicht lesbar, startet portal.yml trotzdem (Review PR-7, Befund 1).
 * @param {import('./push.js').Push} push
 * @param {Env} env
 */
async function start(push, env) {
  if (push.ref !== 'refs/heads/main') return reply(204, { result: 'ignored', reason: 'branch' });
  const results = await Promise.allSettled([startPortal(push, env), startSync(push, env)]);
  const workflows = results.flatMap((result) => (result.status === 'fulfilled' && result.value ? [result.value] : []));
  const reasons = results.flatMap((result) =>
    result.status === 'rejected' ? [result.reason instanceof Error ? result.reason.message : 'unknown'] : [],
  );
  if (reasons.length > 0) {
    // Sichtbar machen statt verschlucken: 502 erscheint im Webhook-Protokoll von GitHub, die Meldung im Worker-Log.
    console.error(JSON.stringify({ result: 'error', repo: push.repo, workflows, reasons }));
    return new Response(null, { status: 502 });
  }
  if (workflows.length === 0) return reply(204, { result: 'ignored', reason: 'paths' });
  return reply(202, { result: 'started', workflows });
}

/**
 * @param {Request} request
 * @param {Env} env
 * @returns {Promise<Response>}
 */
async function handle(request, env) {
  if (request.method !== 'POST') return reply(405, { result: 'rejected', reason: 'method' });
  const body = await request.text();
  if (!(await verifySignature(env.WEBHOOK_SECRET, body, request.headers.get('X-Hub-Signature-256')))) {
    return reply(401, { result: 'rejected', reason: 'signature' });
  }
  if (request.headers.get('X-GitHub-Event') !== 'push') return reply(204, { result: 'ignored', reason: 'event' });
  const push = parsePush(parseJson(body));
  if (!push) return reply(400, { result: 'rejected', reason: 'payload' });
  return start(push, env);
}

export default { fetch: handle };
