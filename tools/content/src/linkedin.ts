import { stripVTControlCharacters } from 'node:util';

// LinkedIn Posts API, checked against the docs in T-10 (docs/runbooks/linkedin-zugang.md).
// The outcome decides whether a later run may try again (AK-11, AK-13): a clear rejection means
// no post was created; anything else might have created one and must never be retried blindly.

/** LinkedIn switches a version off after about a year; raise it at the latest after eleven months. */
export const LINKEDIN_VERSION = '202611';

const DEFAULT_BASE_URL = 'https://api.linkedin.com';
const DEFAULT_TIMEOUT_MS = 30_000;
const MAX_REASON = 200;
const AUTHOR_ID = /^[\w-]+$/;
// One post id as documented; a doubled header would be joined with ", " by `Headers.get`.
const POST_ID = /^urn:li:(?:share|ugcPost):\d+$/;
// Reserved characters of the "little Text Format"; each needs a backslash, or LinkedIn cuts or reinterprets the text.
const RESERVED = /[|{}@[\]()<>#\\*_~]/g;

export type PublishResult =
  { kind: 'ok'; id: string; link: string } | { kind: 'rejected'; reason: string } | { kind: 'unclear'; reason: string };

export interface LinkedInOptions {
  token: string;
  /** Member id from `userinfo` (`sub`), without the `urn:li:person:` prefix. */
  author: string;
  baseUrl?: string;
  timeoutMs?: number;
}

const HINTS: Record<number, string> = {
  401: 'Zugang abgelaufen oder ungültig',
  403: 'Recht fehlt',
  422: 'Inhalt abgelehnt',
  429: 'zu viele Anfragen',
};

/** `LINKEDIN_AUTHOR` is the bare member id from `userinfo`, not the URN. */
export function isAuthorId(value: string): boolean {
  return AUTHOR_ID.test(value);
}

export function escapeLittleText(text: string): string {
  return text.replace(RESERVED, (char) => `\\${char}`);
}

/** LinkedIn answers errors as JSON with `message`; anything else is taken as it is. */
function messageText(body: string): string {
  try {
    const parsed: unknown = JSON.parse(body);
    return typeof parsed === 'object' && parsed !== null && 'message' in parsed ? String(parsed.message) : body;
  } catch {
    return body;
  }
}

/** Only a short first line of LinkedIn's message, without control characters, goes into the reason. */
async function messageOf(response: Response): Promise<string> {
  const message = messageText(await response.text().catch(() => ''));
  return stripVTControlCharacters(message.split('\n')[0] ?? '').slice(0, MAX_REASON);
}

async function classify(response: Response): Promise<PublishResult> {
  if (response.status === 201) {
    const id = response.headers.get('x-restli-id');
    if (id === null || id === '') return { kind: 'unclear', reason: 'HTTP 201 ohne x-restli-id' };
    if (!POST_ID.test(id)) {
      return {
        kind: 'unclear',
        reason: `HTTP 201 mit unerwarteter Kennung: ${stripVTControlCharacters(id).slice(0, MAX_REASON)}`,
      };
    }
    return { kind: 'ok', id, link: `https://www.linkedin.com/feed/update/${id}/` };
  }
  const message = await messageOf(response);
  const reason = `HTTP ${String(response.status)}: ${[HINTS[response.status], message].filter(Boolean).join(': ')}`;
  const rejected = response.status >= 400 && response.status < 500;
  return { kind: rejected ? 'rejected' : 'unclear', reason };
}

/** Creates a public text post in the owner's name. */
export async function createPost(text: string, options: LinkedInOptions): Promise<PublishResult> {
  if (!isAuthorId(options.author)) throw new Error('LINKEDIN_AUTHOR: ungültige Kennung');
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const body = {
    author: `urn:li:person:${options.author}`,
    commentary: escapeLittleText(text),
    visibility: 'PUBLIC',
    distribution: { feedDistribution: 'MAIN_FEED', targetEntities: [], thirdPartyDistributionChannels: [] },
    lifecycleState: 'PUBLISHED',
    isReshareDisabledByAuthor: false,
  };
  try {
    const response = await fetch(`${options.baseUrl ?? DEFAULT_BASE_URL}/rest/posts`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${options.token}`,
        'Linkedin-Version': LINKEDIN_VERSION,
        'X-Restli-Protocol-Version': '2.0.0',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
    });
    return await classify(response);
  } catch (error) {
    if (error instanceof Error && error.name === 'TimeoutError') {
      return { kind: 'unclear', reason: `Zeitüberschreitung nach ${String(timeoutMs)} ms` };
    }
    const cause = error instanceof Error ? error.message : String(error);
    return { kind: 'unclear', reason: `Netzfehler: ${stripVTControlCharacters(cause).slice(0, MAX_REASON)}` };
  }
}
