// Difference between AI draft and approved version, measured in words (plan, "Abweichungsmaß", AK-16).

type Op = { kind: 'same'; word: string } | { kind: 'change'; removed: string[]; added: string[] };

/** Words are runs of letters and digits; punctuation and line breaks do not count, case does. */
function words(text: string): string[] {
  return text
    .normalize('NFC')
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
}

/** cost[i][j]: word edit distance between a[i…] and b[j…] (insert, delete, replace each 1). */
function costTable(a: string[], b: string[]): number[][] {
  const cost = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === a.length ? b.length - j : j === b.length ? a.length - i : 0)),
  );
  for (let i = a.length - 1; i >= 0; i -= 1) {
    const row = cost[i] ?? [];
    const next = cost[i + 1] ?? [];
    for (let j = b.length - 1; j >= 0; j -= 1) {
      const replace = (next[j + 1] ?? 0) + (a[i] === b[j] ? 0 : 1);
      row[j] = Math.min(replace, (next[j] ?? 0) + 1, (row[j + 1] ?? 0) + 1);
    }
  }
  return cost;
}

function pushChange(ops: Op[], removed: string | undefined, added: string | undefined): void {
  let last = ops.at(-1);
  if (last?.kind !== 'change') {
    last = { kind: 'change', removed: [], added: [] };
    ops.push(last);
  }
  if (removed !== undefined) last.removed.push(removed);
  if (added !== undefined) last.added.push(added);
}

type Step = 'same' | 'replace' | 'delete' | 'insert';

/** Picks the step that keeps the minimal distance; equal words first, then replace, delete, insert. */
function nextStep(a: string[], b: string[], i: number, j: number, at: (i: number, j: number) => number): Step {
  const [wordA, wordB] = [a[i], b[j]];
  if (wordA === undefined) return 'insert';
  if (wordB === undefined) return 'delete';
  if (wordA === wordB && at(i, j) === at(i + 1, j + 1)) return 'same';
  if (wordA !== wordB && at(i, j) === at(i + 1, j + 1) + 1) return 'replace';
  return at(i, j) === at(i + 1, j) + 1 ? 'delete' : 'insert';
}

/** Walks the cost table from the start; equal words stay, everything else is grouped into changes. */
function operations(a: string[], b: string[]): Op[] {
  const cost = costTable(a, b);
  const at = (i: number, j: number): number => cost[i]?.[j] ?? 0;
  const ops: Op[] = [];
  let [i, j] = [0, 0];
  while (i < a.length || j < b.length) {
    const step = nextStep(a, b, i, j, at);
    if (step === 'same') ops.push({ kind: 'same', word: a[i] ?? '' });
    else pushChange(ops, step === 'insert' ? undefined : a[i], step === 'delete' ? undefined : b[j]);
    if (step !== 'insert') i += 1;
    if (step !== 'delete') j += 1;
  }
  return ops;
}

/** Raw values behind the deviation: word changes and word count of the longer text. */
export function editDistance(draft: string, final: string): { changes: number; words: number } {
  const [a, b] = [words(draft), words(final)];
  return { changes: costTable(a, b)[0]?.[0] ?? 0, words: Math.max(a.length, b.length) };
}

/** Deviation in whole percent: word edit distance divided by the word count of the longer text. */
export function deviation(draft: string, final: string): number {
  const { changes, words: longer } = editDistance(draft, final);
  return longer === 0 ? 0 : Math.round((changes / longer) * 100);
}

/** Word difference for the learning loop: `[-removed-]` and `{+added+}` as in `git diff --word-diff`. */
export function wordDiff(draft: string, final: string): string {
  return operations(words(draft), words(final))
    .flatMap((op) => {
      if (op.kind === 'same') return [op.word];
      const removed = op.removed.length > 0 ? [`[-${op.removed.join(' ')}-]`] : [];
      const added = op.added.length > 0 ? [`{+${op.added.join(' ')}+}`] : [];
      return [...removed, ...added];
    })
    .join(' ');
}
