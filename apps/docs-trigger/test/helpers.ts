import { createHmac } from 'node:crypto';

export const SECRET = 'test-webhook-secret';
export const SHA = 'a'.repeat(40);

/** Push-Ereignis wie von GitHub, nur mit den Feldern, die der Worker liest, plus Felder mit Personenbezug. */
export function push(repo: string, paths: string[], ref = 'refs/heads/main'): Record<string, unknown> {
  return {
    ref,
    after: SHA,
    repository: { full_name: `codeslage/${repo}` },
    pusher: { name: 'person-x', email: 'person-x@example.org' },
    commits: [{ message: 'geheime Nachricht', added: paths, modified: [], removed: [] }],
  };
}

/** HMAC-SHA256 wie im Header X-Hub-Signature-256. */
export function sign(body: string, secret = SECRET): string {
  return `sha256=${createHmac('sha256', secret).update(body).digest('hex')}`;
}

/** Signierte Anfrage an den Worker; `signature` ersetzt die korrekte Signatur. */
export function webhook(payload: unknown, options: { event?: string; signature?: string | null } = {}): Request {
  const body = typeof payload === 'string' ? payload : JSON.stringify(payload);
  const headers = new Headers({ 'X-GitHub-Event': options.event ?? 'push', 'Content-Type': 'application/json' });
  const signature = options.signature === undefined ? sign(body) : options.signature;
  if (signature !== null) headers.set('X-Hub-Signature-256', signature);
  return new Request('https://docs-trigger.codeslage.de/', { method: 'POST', headers, body });
}
