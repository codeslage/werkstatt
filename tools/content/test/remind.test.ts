import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { checkTokenExpiry, checkVersionAge } from '../src/remind.ts';

const CLI = join(import.meta.dirname, '../src/cli.ts');
const at = (iso: string): Date => new Date(iso);

describe('Erinnerung vor Ablauf des LinkedIn-Zugangs (AK-14)', () => {
  it('ist am Tag −8 still', () => {
    expect(checkTokenExpiry('2027-02-13', at('2027-02-05T08:00:00+01:00'))).toBeUndefined();
  });

  it('meldet sich ab Tag −7 täglich bis Tag −1 mit Datum', () => {
    expect(checkTokenExpiry('2027-02-13', at('2027-02-06T08:00:00+01:00'))).toBe(
      'LinkedIn-Zugang läuft am 2027-02-13 ab (in 7 Tagen); erneuern nach docs/runbooks/linkedin-zugang.md',
    );
    expect(checkTokenExpiry('2027-02-13', at('2027-02-12T23:30:00+01:00'))).toMatch(/\(in 1 Tag\)/);
  });

  it('zählt Tage in deutscher Zeit, auch kurz nach Mitternacht', () => {
    // 00:30 deutscher Zeit ist noch der Vortag in UTC.
    expect(checkTokenExpiry('2027-02-13', at('2027-02-06T00:30:00+01:00'))).toMatch(/\(in 7 Tagen\)/);
    expect(checkTokenExpiry('2027-02-13', at('2027-02-05T23:30:00+01:00'))).toBeUndefined();
  });

  it('meldet einen abgelaufenen Zugang', () => {
    expect(checkTokenExpiry('2027-02-13', at('2027-02-13T10:00:00+01:00'))).toBe(
      'LinkedIn-Zugang ist am 2027-02-13 abgelaufen; erneuern nach docs/runbooks/linkedin-zugang.md',
    );
  });

  it.each([undefined, '', '13.02.2027', '2027-02-30', '2027-13-01', '2027-02-32'])(
    'meldet eine fehlende oder ungültige Variable (%s)',
    (value) => {
      expect(checkTokenExpiry(value, at('2027-02-01T10:00:00+01:00'))).toMatch(
        /^LINKEDIN_TOKEN_EXPIRES fehlt oder ist kein Datum/,
      );
    },
  );
});

describe('Alter der LinkedIn-API-Version (P6)', () => {
  it('ist bis elf Monate nach dem Monat der Version still', () => {
    expect(checkVersionAge('202611', at('2027-09-30T23:30:00+02:00'))).toBeUndefined();
  });

  it('meldet sich ab elf Monaten mit Version und Ort', () => {
    expect(checkVersionAge('202611', at('2027-10-01T00:30:00+02:00'))).toBe(
      'LinkedIn-API-Version 202611 ist 11 Monate alt; in tools/content/src/linkedin.ts anheben (LinkedIn schaltet nach etwa einem Jahr ab)',
    );
  });
});

describe('content remind', () => {
  const run = (expires: string | undefined) => {
    const env: NodeJS.ProcessEnv = { ...process.env };
    delete env['LINKEDIN_TOKEN_EXPIRES'];
    if (expires !== undefined) env['LINKEDIN_TOKEN_EXPIRES'] = expires;
    return spawnSync(process.execPath, [CLI, 'remind'], { encoding: 'utf8', env });
  };

  it('endet rot mit der Meldung, wenn die Variable fehlt', () => {
    const result = run(undefined);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('LINKEDIN_TOKEN_EXPIRES fehlt');
  });

  it('endet grün bei einem Zugang, der noch lange gilt', () => {
    expect(run('2999-01-01').status).toBe(0);
  });
});
