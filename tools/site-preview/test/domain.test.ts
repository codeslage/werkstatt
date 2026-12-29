import { describe, expect, it } from 'vitest';

import { domainFrom } from '../src/cloudflare.ts';

const PAGES = 'codeslage-vorschau-a.pages.dev';
const body = (domains: unknown) => ({ result: { domains } });

describe('Adresse der Vorschau', () => {
  it('AK-17 übernimmt die Vorschau-Adresse des Projekts', () => {
    expect(domainFrom(body([PAGES, 'vorschau-beispiel.codeslage.de']))).toBe('vorschau-beispiel.codeslage.de');
  });

  it.each([[undefined], [[]], [[PAGES]], [['codeslage.de']], [['vorschau-a.codeslage.de', 'vorschau-b.codeslage.de']]])(
    'AK-17 lehnt %j als nicht eindeutig ab',
    (domains) => {
      expect(() => domainFrom(body(domains))).toThrow('genau eine Adresse');
    },
  );
});
