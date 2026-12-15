// Planning part of the schedule (AK-19, AK-12): one post per day, a slot suggestion for the
// next free evening in a week with fewer than two posts, withdrawn posts count for nothing.

export interface PlannedPost {
  id: string;
  status: string;
  /** Planned time (`publish_at`); missing until the owner or the suggestion sets one. */
  publishAt?: string;
  /** Actual time of publication (`veroeffentlicht.am`). */
  publishedAt?: string;
}

const MAX_PER_WEEK = 2;
const SLOT_TIME = '19:00:00';
// A suggestion never looks further ahead than this; there is always a free week well before.
const MAX_DAYS_AHEAD = 366;
const DAY_MS = 24 * 60 * 60 * 1000;

const BERLIN_DAY = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin', dateStyle: 'short' });
const BERLIN_OFFSET = new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Berlin', timeZoneName: 'shortOffset' });

/** Calendar day in German time, as `JJJJ-MM-TT`. */
export function berlinDay(date: Date): string {
  return BERLIN_DAY.format(date);
}

function addDays(day: string, days: number): string {
  return new Date(Date.parse(`${day}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10);
}

/** Monday of the calendar week the day belongs to; identifies the week. */
function weekOf(day: string): string {
  const weekday = new Date(`${day}T00:00:00Z`).getUTCDay();
  return addDays(day, -((weekday + 6) % 7));
}

/** UTC offset in German time on that day; clocks change at night, so noon is valid for the evening. */
function berlinOffset(day: string): string {
  const name = BERLIN_OFFSET.formatToParts(new Date(`${day}T12:00:00Z`)).find((p) => p.type === 'timeZoneName');
  const hours = Number(name?.value.replace('GMT', '') ?? 0);
  return `+${String(hours).padStart(2, '0')}:00`;
}

function counts(post: PlannedPost): boolean {
  return post.status !== 'zurueckgezogen';
}

/** Day a post occupies; a post without a time counts for the day of the check. */
function dayOf(post: PlannedPost, now: Date): string {
  const time = post.status === 'veroeffentlicht' ? (post.publishedAt ?? post.publishAt) : post.publishAt;
  return berlinDay(time === undefined ? now : new Date(time));
}

/**
 * At most one post per day, checked at the Abnahme and when moving a post (AK-19, AK-12).
 * More than two per week is allowed here: it only happens when the owner sets the time himself.
 */
export function checkOnePerDay(post: PlannedPost, others: PlannedPost[], now: Date): string[] {
  // A withdrawn post occupies no day, so it never collides either (AK-12).
  if (!counts(post)) return [];
  const day = dayOf(post, now);
  const taken = others.find((other) => other.id !== post.id && counts(other) && dayOf(other, now) === day);
  return taken === undefined ? [] : [`Am ${day} ist schon ein Post: ${taken.id}`];
}

/** Next free evening (19:00 German time) in a week with fewer than two posts (AK-19). */
export function suggestSlot(others: PlannedPost[], now: Date): string {
  const days = others.filter(counts).map((other) => dayOf(other, now));
  const today = berlinDay(now);
  for (let offset = 0; offset <= MAX_DAYS_AHEAD; offset += 1) {
    const day = addDays(today, offset);
    const slot = `${day}T${SLOT_TIME}${berlinOffset(day)}`;
    const free = !days.includes(day) && days.filter((d) => weekOf(d) === weekOf(day)).length < MAX_PER_WEEK;
    if (free && new Date(slot) > now) return slot;
  }
  throw new Error(`Kein freier Abend in den nächsten ${String(MAX_DAYS_AHEAD)} Tagen`);
}

// Due part of the schedule (AK-9, AK-10): the run reads only `main`, so `approvedAt` is the time the
// post file last came to `main` (see approved.ts).

const LATE_LIMIT_MS = DAY_MS;

const BERLIN_CLOCK = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Berlin',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

/** Clock time in German time, as `HH:MM`; comparable as text. */
function berlinClock(date: Date): string {
  return BERLIN_CLOCK.format(date);
}

/**
 * Planned posts are due at the later of their time and the Abnahme; without a time, at the Abnahme.
 * A post that did not go out on that day (daily limit, retry after a failure) is due on any later
 * day only from its clock time, or from 19:00 without a time, so it never goes out before the evening (P7).
 */
export function isDue(post: PlannedPost, approvedAt: Date, now: Date): boolean {
  if (post.status !== 'geplant') return false;
  const planned = post.publishAt === undefined ? approvedAt : new Date(post.publishAt);
  const dueAt = new Date(Math.max(planned.getTime(), approvedAt.getTime()));
  if (now < dueAt) return false;
  if (berlinDay(now) === berlinDay(dueAt)) return true;
  const clock = post.publishAt === undefined ? SLOT_TIME.slice(0, 5) : berlinClock(new Date(post.publishAt));
  return berlinClock(now) >= clock;
}

/** Approved more than 24 h after its time: the post is dropped instead of going out late (AK-10). */
export function isTooLate(post: PlannedPost, approvedAt: Date): boolean {
  if (post.publishAt === undefined) return false;
  return approvedAt.getTime() - new Date(post.publishAt).getTime() > LATE_LIMIT_MS;
}
