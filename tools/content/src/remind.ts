import { LINKEDIN_VERSION } from './linkedin.ts';
import { berlinDay } from './schedule.ts';

// The LinkedIn access token lasts 60 days and cannot be refreshed by a self-serve app (T-10), so a
// daily run turns red from seven days before expiry until the owner renews it and sets the new date (AK-14).

const WARN_DAYS = 7;
const DAY_MS = 24 * 60 * 60 * 1000;
const RUNBOOK = 'docs/runbooks/linkedin-zugang.md';
const DATE = /^\d{4}-\d{2}-\d{2}$/;

function isDate(value: string): boolean {
  if (!DATE.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  // Month 13 is invalid, 30 February rolls over to March: both are no date.
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

/** Message for a red run, or `undefined` while the token is valid for more than seven days. */
export function checkTokenExpiry(expires: string | undefined, now: Date): string | undefined {
  if (expires === undefined || !isDate(expires)) {
    return `LINKEDIN_TOKEN_EXPIRES fehlt oder ist kein Datum (JJJJ-MM-TT); setzen nach ${RUNBOOK}`;
  }
  const days = (Date.parse(`${expires}T00:00:00Z`) - Date.parse(`${berlinDay(now)}T00:00:00Z`)) / DAY_MS;
  if (days <= 0) return `LinkedIn-Zugang ist am ${expires} abgelaufen; erneuern nach ${RUNBOOK}`;
  if (days > WARN_DAYS) return undefined;
  const left = days === 1 ? '1 Tag' : `${String(days)} Tagen`;
  return `LinkedIn-Zugang läuft am ${expires} ab (in ${left}); erneuern nach ${RUNBOOK}`;
}

// LinkedIn switches an API version off after about a year (T-10); eleven months leave a month to raise it (P6).
const VERSION_WARN_MONTHS = 11;

/** Message for a red run once the client's API version is eleven months old. */
export function checkVersionAge(version: string, now: Date): string | undefined {
  const [year, month] = [Number(version.slice(0, 4)), Number(version.slice(4, 6))];
  const [nowYear, nowMonth] = berlinDay(now).split('-').map(Number) as [number, number];
  const age = (nowYear - year) * 12 + (nowMonth - month);
  if (age < VERSION_WARN_MONTHS) return undefined;
  return `LinkedIn-API-Version ${version} ist ${String(age)} Monate alt; in tools/content/src/linkedin.ts anheben (LinkedIn schaltet nach etwa einem Jahr ab)`;
}

/** Everything `content remind` reports: access expiry (AK-14) and the age of the API version (P6). */
export function remindMessages(expires: string | undefined, now: Date): string[] {
  return [checkTokenExpiry(expires, now), checkVersionAge(LINKEDIN_VERSION, now)].filter(
    (message): message is string => message !== undefined,
  );
}
