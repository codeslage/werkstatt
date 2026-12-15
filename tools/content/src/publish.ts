import type { ApprovedPost } from './approved.ts';
import type { PublishResult } from './linkedin.ts';
import { parsePost } from './post.ts';
import { berlinDay, isDue, isTooLate, type PlannedPost } from './schedule.ts';
import { validatePost } from './schema.ts';
import { RaceError, transition, type Entries, type Entry, type LoadedState } from './state.ts';

// `content publish` (ADR 0017, plan steps 1–8): every due post is handled on its own, so one failure
// never stops the others; the run reports all errors at the end. Only a failed push of the state
// stops the whole run, because then another run is at work.

const RUNBOOK = 'docs/runbooks/linkedin-zugang.md';

export interface PublishContext {
  /** Posts on `main` with their Abnahme (approved.ts). */
  posts: ApprovedPost[];
  now: Date;
  store: {
    load(): LoadedState;
    save(loaded: LoadedState, entries: Entries, message: string): LoadedState;
  };
  send(text: string): Promise<PublishResult>;
  /** Findings of the public check with blocklist (AK-7); empty means clean. */
  publicCheck(id: string, text: string): string[];
}

export interface PublishReport {
  errors: string[];
  /** `id: link` of every post published in this run. */
  published: string[];
}

interface Candidate {
  planned: PlannedPost;
  text: string;
  approvedAt: Date;
}

function toCandidate(post: ApprovedPost): Candidate | string {
  try {
    const { fields, body } = parsePost(post.text);
    const problems = validatePost(fields);
    if (problems.length > 0) return `${post.path}: ${problems.join('; ')}`;
    const { id, status, publish_at: publishAt } = fields as Record<string, string>;
    const planned: PlannedPost = {
      id: id ?? '',
      status: status ?? '',
      ...(publishAt === undefined ? {} : { publishAt }),
    };
    return { planned, text: body.trim(), approvedAt: post.approvedAt };
  } catch (error) {
    return `${post.path}: ${error instanceof Error ? error.message : String(error)}`;
  }
}

class Run {
  readonly report: PublishReport = { errors: [], published: [] };
  private readonly context: PublishContext;
  private loaded: LoadedState;
  private readonly stamp: string;

  constructor(context: PublishContext) {
    this.context = context;
    this.loaded = context.store.load();
    this.stamp = context.now.toISOString();
  }

  private save(id: string, next: Entry): void {
    const entries = transition(this.loaded.entries, id, next);
    this.loaded = this.context.store.save(this.loaded, entries, `${id}: ${next.zustand}`);
  }

  private fail(id: string, message: string): void {
    this.report.errors.push(`${id}: ${message}`);
  }

  /** Another post that holds today's slot: published or still in work (AK-19). */
  private takenToday(id: string): string | undefined {
    const today = berlinDay(this.context.now);
    return Object.entries(this.loaded.entries).find(
      ([other, entry]) =>
        other !== id &&
        (entry.zustand === 'veroeffentlicht' || entry.zustand === 'in-arbeit') &&
        berlinDay(new Date(entry.am)) === today,
    )?.[0];
  }

  /** Daily limit (AK-19, P7): red only in the run that blocks the post, not every 15 minutes until midnight. */
  private postpone(id: string, taken: string): void {
    this.save(id, { zustand: 'verschoben', am: this.stamp });
    this.fail(id, `heute ist schon ein Post: ${taken}; verschoben`);
  }

  /** Step 3: the state alone rules the post out; only `in-arbeit` needs a human. */
  private settled(id: string, entry: Entry | undefined): boolean {
    if (entry === undefined || entry.zustand === 'fehlgeschlagen') return false;
    if (entry.zustand === 'in-arbeit')
      this.fail(id, `in Arbeit seit ${entry.am}, Ausgang unklar; klären nach ${RUNBOOK}`);
    // Postponed today: stays postponed even if the day frees up, so the owner's planned post keeps its day (P7).
    if (entry.zustand === 'verschoben') return berlinDay(new Date(entry.am)) === berlinDay(this.context.now);
    return true;
  }

  /** Steps 3–6: whether the post may go out now; reports why not where that needs a human. */
  private mayPost(candidate: Candidate, entry: Entry | undefined): boolean {
    const { id } = candidate.planned;
    if (this.settled(id, entry)) return false;
    if (isTooLate(candidate.planned, candidate.approvedAt)) {
      this.save(id, { zustand: 'verworfen', am: this.stamp });
      this.fail(id, 'verworfen, mehr als 24 h nach dem Zeitpunkt abgenommen');
      return false;
    }
    const taken = this.takenToday(id);
    if (taken !== undefined) {
      this.postpone(id, taken);
      return false;
    }
    const hits = this.context.publicCheck(id, candidate.text);
    for (const hit of hits) this.fail(id, `oeffentlich: ${hit}`);
    return hits.length === 0;
  }

  /** Steps 7–8: note `in-arbeit` first, then call LinkedIn and record the outcome. */
  private async post(candidate: Candidate, previous: Entry | undefined): Promise<void> {
    const { id } = candidate.planned;
    this.save(id, { zustand: 'in-arbeit', am: this.stamp });
    const result = await this.context.send(candidate.text);
    if (result.kind === 'ok') {
      this.save(id, { zustand: 'veroeffentlicht', am: this.stamp, kennung: result.id, link: result.link });
      this.report.published.push(`${id}: ${result.link}`);
    } else if (result.kind === 'rejected') {
      this.save(id, { zustand: 'fehlgeschlagen', am: this.stamp, grund: result.reason });
      // Red once per reason: a retry that fails the same way would otherwise mail every 15 minutes.
      const repeated = previous?.zustand === 'fehlgeschlagen' && previous.grund === result.reason;
      if (!repeated) this.fail(id, `fehlgeschlagen: ${result.reason}`);
    } else {
      this.fail(id, `Ausgang unklar (${result.reason}), bleibt in Arbeit; klären nach ${RUNBOOK}`);
    }
  }

  async handle(candidate: Candidate): Promise<void> {
    if (!isDue(candidate.planned, candidate.approvedAt, this.context.now)) return;
    const { id } = candidate.planned;
    const entry = Object.hasOwn(this.loaded.entries, id) ? this.loaded.entries[id] : undefined;
    try {
      if (this.mayPost(candidate, entry)) await this.post(candidate, entry);
    } catch (error) {
      // Only a race stops the run; anything else is this post's problem (review T-12 to T-14).
      if (error instanceof RaceError) throw error;
      this.fail(id, error instanceof Error ? error.message : String(error));
    }
  }
}

/** Publishes every due post on `main` at most once; errors carry the post id and the reason. */
export async function publish(context: PublishContext): Promise<PublishReport> {
  const run = new Run(context);
  const candidates: Candidate[] = [];
  for (const post of context.posts) {
    const candidate = toCandidate(post);
    if (typeof candidate === 'string') run.report.errors.push(candidate);
    else candidates.push(candidate);
  }
  for (const candidate of candidates) await run.handle(candidate);
  return run.report;
}
