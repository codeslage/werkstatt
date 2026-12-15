import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createPost, escapeLittleText, LINKEDIN_VERSION } from '../src/linkedin.ts';

type Handler = (req: IncomingMessage, body: string, res: ServerResponse) => void;

let handler: Handler = (_req, _body, res) => res.end();
let server: Server;
let baseUrl = '';

beforeAll(async () => {
  server = createServer((req, res) => {
    let body = '';
    req.on('data', (chunk: Buffer) => (body += chunk.toString()));
    req.on('end', () => handler(req, body, res));
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  baseUrl = `http://127.0.0.1:${String((server.address() as AddressInfo).port)}`;
});
afterAll(() => {
  server.closeAllConnections();
  server.close();
});

const options = (): Parameters<typeof createPost>[1] => ({ token: 'tok', author: 'abc-123', baseUrl, timeoutMs: 300 });
const reply =
  (status: number, headers: Record<string, string> = {}, body = ''): Handler =>
  (_req, _body, res) => {
    res.writeHead(status, headers).end(body);
  };

describe('Post anlegen (AK-9)', () => {
  it('sendet Header und Felder nach dem geprüften API-Stand und liefert Kennung und Link', async () => {
    let seen: { req: IncomingMessage; body: string } | undefined;
    handler = (req, body, res) => {
      seen = { req, body };
      res.writeHead(201, { 'x-restli-id': 'urn:li:share:7001' }).end();
    };
    expect(await createPost('Hallo (Welt)', options())).toEqual({
      kind: 'ok',
      id: 'urn:li:share:7001',
      link: 'https://www.linkedin.com/feed/update/urn:li:share:7001/',
    });
    expect(seen?.req.method).toBe('POST');
    expect(seen?.req.url).toBe('/rest/posts');
    expect(seen?.req.headers).toMatchObject({
      authorization: 'Bearer tok',
      'linkedin-version': LINKEDIN_VERSION,
      'x-restli-protocol-version': '2.0.0',
      'content-type': 'application/json',
    });
    expect(JSON.parse(seen?.body ?? '')).toEqual({
      author: 'urn:li:person:abc-123',
      commentary: 'Hallo \\(Welt\\)',
      visibility: 'PUBLIC',
      distribution: { feedDistribution: 'MAIN_FEED', targetEntities: [], thirdPartyDistributionChannels: [] },
      lifecycleState: 'PUBLISHED',
      isReshareDisabledByAuthor: false,
    });
  });
});

describe('Antworten einteilen (AK-11, AK-13)', () => {
  it.each([
    [401, 'rejected', /^HTTP 401: Zugang abgelaufen/],
    [403, 'rejected', /^HTTP 403: /],
    [422, 'rejected', /^HTTP 422: Inhalt abgelehnt: Duplikat$/],
    [429, 'rejected', /^HTTP 429: /],
    [500, 'unclear', /^HTTP 500: /],
    [503, 'unclear', /^HTTP 503: /],
  ])('%i → %s', async (status, kind, reason) => {
    handler = reply(status, { 'content-type': 'application/json' }, JSON.stringify({ message: 'Duplikat', status }));
    const result = await createPost('Text', options());
    expect(result.kind).toBe(kind);
    expect(result.kind === 'ok' ? '' : result.reason).toMatch(reason);
  });

  it('wertet eine Zeitüberschreitung als unklaren Ausgang', async () => {
    handler = () => undefined;
    expect(await createPost('Text', options())).toEqual({ kind: 'unclear', reason: 'Zeitüberschreitung nach 300 ms' });
  });

  it('wertet einen Netzfehler als unklaren Ausgang, weil der Post entstanden sein kann', async () => {
    handler = (req) => req.socket.destroy();
    expect((await createPost('Text', options())).kind).toBe('unclear');
  });

  it('wertet 201 ohne Kennung als unklaren Ausgang', async () => {
    handler = reply(201);
    expect(await createPost('Text', options())).toEqual({ kind: 'unclear', reason: 'HTTP 201 ohne x-restli-id' });
  });

  it('wertet eine Kennung in falscher Form als unklaren Ausgang', async () => {
    handler = reply(201, { 'x-restli-id': 'urn:li:share:1, urn:li:share:2' });
    expect(await createPost('Text', options())).toEqual({
      kind: 'unclear',
      reason: 'HTTP 201 mit unerwarteter Kennung: urn:li:share:1, urn:li:share:2',
    });
  });

  it('nimmt aus der Fehlermeldung von LinkedIn nur eine kurze Zeile ohne Steuerzeichen', async () => {
    handler = reply(400, {}, JSON.stringify({ message: `${'x'.repeat(300)}\n\u001b[31m Farbe` }));
    const result = await createPost('Text', options());
    expect(result.kind === 'ok' ? '' : result.reason).toBe(`HTTP 400: ${'x'.repeat(200)}`);
  });
});

describe('Autor-Kennung (Artikel VII)', () => {
  it('lehnt eine Kennung mit fremden Zeichen ab, bevor etwas gesendet wird', async () => {
    let called = false;
    handler = (_req, _body, res) => {
      called = true;
      res.end();
    };
    await expect(createPost('Text', { ...options(), author: 'urn:li:person:x/../y' })).rejects.toThrow(
      'LINKEDIN_AUTHOR: ungültige Kennung',
    );
    expect(called).toBe(false);
  });
});

describe('little Text Format', () => {
  it('maskiert alle reservierten Zeichen und lässt den Rest', () => {
    expect(escapeLittleText('a|b{c}d@e[f]g(h)i<j>k#l\\m*n_o~p ä 5 % – „x“')).toBe(
      'a\\|b\\{c\\}d\\@e\\[f\\]g\\(h\\)i\\<j\\>k\\#l\\\\m\\*n\\_o\\~p ä 5 % – „x“',
    );
  });
});
