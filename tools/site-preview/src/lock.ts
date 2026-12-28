const TIMEOUT_MS = 10_000;
const REDIRECTS = new Set([301, 302, 303, 307, 308]);

function isAccessLogin(location: string | null): boolean {
  if (location === null) return false;
  try {
    const url = new URL(location);
    return (
      url.protocol === 'https:' &&
      url.hostname.endsWith('.cloudflareaccess.com') &&
      url.pathname.startsWith('/cdn-cgi/access/login')
    );
  } catch {
    return false;
  }
}

/**
 * Gesperrt ist nur, was die Anmeldung nachweist: Umleitung dorthin, 401 oder 403.
 * Ein Netzfehler zählt als nicht nachgewiesen, denn er sagt nichts über die Sperre.
 */
export async function isLocked(fetchFn: typeof fetch, url: string): Promise<boolean> {
  try {
    const response = await fetchFn(url, { redirect: 'manual', signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (response.status === 401 || response.status === 403) return true;
    return REDIRECTS.has(response.status) && isAccessLogin(response.headers.get('location'));
  } catch {
    return false;
  }
}
