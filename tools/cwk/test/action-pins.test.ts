import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseManifest } from '../src/schema.ts';

// Change 2026-12-13-dependabot-cwk-dateien: Dependabot sieht CWK-Quellen unter cwk/files/ nicht, und in den
// Projekt-Repos nimmt exclude-paths die CWK-Dateien aus. Damit die Actions dort trotzdem aktuell bleiben, müssen ihre
// Pins denen in werkstatt gleichen, die Dependabot pflegt. Ein Update-PR in werkstatt wird sonst hier rot.

const REPO_ROOT = join(import.meta.dirname, '..', '..', '..');
const USES = /^\s*-?\s*uses:\s*['"]?([^\s'"#]+)/gm;
const PINNED = /^([\w.-]+\/[\w./-]+)@([0-9a-f]{40})$/;
// Lokale Actions und die wiederverwendbaren Workflows von werkstatt (Pin per Sync) haben keinen SHA-Pin.
const UNPINNED_ALLOWED = /^(\.\/|codeslage\/werkstatt\/.+@CWK_REF$)/;

/** Alle `uses:`-Ziele einer Datei, als Liste, damit doppelte Einträge mit verschiedenen Pins auffallen. */
function uses(text: string): string[] {
  return [...text.matchAll(USES)].map((match) => match[1] ?? '');
}

function pins(text: string): [string, string][] {
  return uses(text).flatMap((target) => {
    const match = PINNED.exec(target);
    return match ? [[match[1] ?? '', match[2] ?? ''] as [string, string]] : [];
  });
}

function maintainedPins(): Map<string, Set<string>> {
  const result = new Map<string, Set<string>>();
  const dirs = [
    '.github/workflows',
    ...readdirSync(join(REPO_ROOT, '.github/actions')).map((d) => `.github/actions/${d}`),
  ];
  for (const dir of dirs) {
    for (const file of readdirSync(join(REPO_ROOT, dir)).filter((name) => /\.ya?ml$/.test(name))) {
      for (const [action, sha] of pins(readFileSync(join(REPO_ROOT, dir, file), 'utf8'))) {
        result.set(action, (result.get(action) ?? new Set()).add(sha));
      }
    }
  }
  return result;
}

const manifest = parseManifest(readFileSync(join(REPO_ROOT, 'cwk', 'manifest.json'), 'utf8'));
const hiddenSources = manifest.files
  .map((file) => file.source)
  .filter((source) => source.startsWith('cwk/files/.github/') && /\.ya?ml$/.test(source));

describe('Action-Pins in CWK-Quellen unter cwk/files/', () => {
  it('es gibt mindestens eine solche Quelle (sonst ist der Test überflüssig)', () => {
    expect(hiddenSources.length).toBeGreaterThan(0);
  });

  it.each(hiddenSources.map((source) => [source]))('%s pinnt jede fremde Action per SHA', (source) => {
    const loose = uses(readFileSync(join(REPO_ROOT, source), 'utf8')).filter(
      (target) => !PINNED.test(target) && !UNPINNED_ALLOWED.test(target),
    );
    expect(loose).toEqual([]);
  });

  it.each(hiddenSources.map((source) => [source]))('%s pinnt jede Action wie werkstatt', (source) => {
    const maintained = maintainedPins();
    for (const [action, sha] of pins(readFileSync(join(REPO_ROOT, source), 'utf8'))) {
      // Genau ein Pin je Action in werkstatt, und derselbe in der Quelle: Ein Update-PR muss die Quelle mitziehen.
      expect(
        [...(maintained.get(action) ?? [])],
        `${action} in ${source}: Pin weicht von .github/ in werkstatt ab`,
      ).toEqual([sha]);
    }
  });
});
