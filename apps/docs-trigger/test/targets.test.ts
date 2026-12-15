import { describe, expect, it } from 'vitest';
import { docsChanged, cwkChanged } from '../src/targets.js';

// Plan 05, T-36 (AK-7, AK-12): Nur Änderungen an Doku bzw. an CWK-Dateien starten einen Lauf.
describe('docsChanged', () => {
  it.each(['docs/runbooks/a.md', 'specs/01-vision.md', 'cwk.json', 'README.md'])('%s ist Doku', (path) => {
    expect(docsChanged([path])).toBe(true);
  });

  it.each(['src/docs/a.ts', 'apps/docs/src/x.ts', 'docs', 'CHANGELOG.md', 'sub/README.md'])(
    '%s ist keine Doku',
    (path) => {
      expect(docsChanged([path])).toBe(false);
    },
  );
});

describe('cwkChanged', () => {
  const manifest = ['CONSTITUTION.md', '.github/workflows/cwk-rules.yml'];

  it('erkennt eine Datei aus dem Manifest', () => {
    expect(cwkChanged(['src/x.ts', '.github/workflows/cwk-rules.yml'], manifest)).toBe(true);
  });

  it('erkennt eine Änderung am Manifest selbst', () => {
    expect(cwkChanged(['cwk/manifest.json'], manifest)).toBe(true);
  });

  it('ignoriert andere Pfade', () => {
    expect(cwkChanged(['tools/cwk/src/sync.ts', 'docs/a.md'], manifest)).toBe(false);
  });
});
