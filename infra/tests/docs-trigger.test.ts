import { describe, expect, it } from 'vitest';

// Plan 05, T-38 (AK-12, AK-21): Der Worker hinter docs-trigger.codeslage.de ist erreichbar und nimmt nur signierte
// Webhooks an. Ohne Netzwerkzugang zu GitHub-Secrets prüfbar: Jede Anfrage ohne gültige Signatur wird abgelehnt und
// startet nichts. Läuft wöchentlich im Drift-Check und lokal: pnpm test:infra docs-trigger.test.ts

const URL = 'https://docs-trigger.codeslage.de/';
const post = (headers: Record<string, string>) =>
  fetch(URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-GitHub-Event': 'push', ...headers },
    body: JSON.stringify({ ref: 'refs/heads/main' }),
    signal: AbortSignal.timeout(15_000),
  });

describe(`${URL} (AK-12)`, () => {
  it('lehnt andere Methoden als POST ab', async () => {
    const response = await fetch(URL, { signal: AbortSignal.timeout(15_000) });
    expect(response.status).toBe(405);
  });

  it('lehnt einen Webhook ohne Signatur ab', async () => {
    expect((await post({})).status).toBe(401);
  });

  it('lehnt einen Webhook mit falscher Signatur ab', async () => {
    expect((await post({ 'X-Hub-Signature-256': `sha256=${'0'.repeat(64)}` })).status).toBe(401);
  });
});
