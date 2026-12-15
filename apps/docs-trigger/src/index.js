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
 * Workflows, die der Push auslöst; liest bei werkstatt das Manifest im Stand des Pushes.
 * @param {import('./push.js').Push} push
 * @returns {Promise<string[]>}
 */
async function workflowsFor(push) {
  const werkstatt = push.repo === 'werkstatt';
  const docs = push.truncated || docsChanged(push.paths);
  const cwk = werkstatt && (push.truncated || cwkChanged(push.paths, await manifestSources(push.after)));
  return [...(docs ? ['portal.yml'] : []), ...(cwk ? ['sync.yml'] : [])];
}

/**
 * @param {import('./push.js').Push} push
 * @param {Env} env
 */
async function start(push, env) {
  if (push.ref !== 'refs/heads/main') return reply(204, { result: 'ignored', reason: 'branch' });
  try {
    const workflows = await workflowsFor(push);
    if (workflows.length === 0) return reply(204, { result: 'ignored', reason: 'paths' });
    await Promise.all(workflows.map((workflow) => dispatch(env.GITHUB_TOKEN, workflow)));
    return reply(202, { result: 'started', workflows });
  } catch (error) {
    // Sichtbar machen statt verschlucken: 502 erscheint im Webhook-Protokoll von GitHub, die Meldung im Worker-Log.
    const reason = error instanceof Error ? error.message : 'unknown';
    console.error(JSON.stringify({ result: 'error', repo: push.repo, reason }));
    return new Response(null, { status: 502 });
  }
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
