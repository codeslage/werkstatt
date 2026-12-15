import { describe, expect, it } from 'vitest';
import { checkPublic } from '../src/public.ts';

// Built at runtime so that the repo itself contains nothing the scan would report.
const BLOCK_TERM = ['sperr', 'begriff', 'content', '0815'].join('-');
const EMAIL = `${['max', 'mustermann'].join('.')}@${['beispiel', 'firma'].join('-')}.de`;
const IP = [185, 12, 64, 7].join('.');
const ENV = { ...process.env, PUBLIC_BLOCKLIST: BLOCK_TERM };

describe('Öffentlich-Prüfung über public-scan (AK-7)', () => {
  it('lässt einen unbedenklichen Text durch', () => {
    expect(checkPublic([{ name: 'post.md', content: 'Heute: Soll 10 h, Ist 6 h.' }], { env: ENV })).toEqual([]);
  });

  it('meldet Sperrbegriff, Mail-Adresse und IP mit Datei und Regel', () => {
    const findings = checkPublic(
      [
        { name: 'post.md', content: `Danke an ${BLOCK_TERM}!` },
        { name: 'konferenz.md', content: `Kontakt: ${EMAIL}\nServer: ${IP}` },
      ],
      { env: ENV },
    );
    expect(findings).toHaveLength(3);
    expect(findings).toContainEqual(expect.stringMatching(/^post\.md:1: .*sperrliste/i));
    expect(findings).toContainEqual(expect.stringMatching(/^konferenz\.md:1: E-Mail-Adresse/));
    expect(findings).toContainEqual(expect.stringMatching(/^konferenz\.md:2: IPv4-Adresse/));
  });

  it('bricht ab, wenn die Sperrliste fehlt und sie verlangt ist', () => {
    const withoutBlocklist: NodeJS.ProcessEnv = { ...ENV };
    delete withoutBlocklist.PUBLIC_BLOCKLIST;
    expect(() =>
      checkPublic([{ name: 'post.md', content: 'Text' }], { env: withoutBlocklist, requireBlocklist: true }),
    ).toThrow(/Sperrliste fehlt/);
  });

  it('lehnt Dateinamen mit Pfadanteilen ab', () => {
    expect(() => checkPublic([{ name: '../post.md', content: 'Text' }], { env: ENV })).toThrow(
      'Ungültiger Dateiname: ../post.md',
    );
  });
});
