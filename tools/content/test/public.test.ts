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
    // Empty instead of unset: unset falls back to a local .sperrliste, which may exist on the owner's machine.
    const withoutBlocklist = { ...ENV, PUBLIC_BLOCKLIST: '' };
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

describe('Öffentlich-Prüfung lässt sich nicht umgehen (AK-7)', () => {
  it('lehnt doppelte Dateinamen ab, statt einen Text still zu überschreiben', () => {
    const texts = [
      { name: 'post.md', content: `Kontakt: ${EMAIL}` },
      { name: 'post.md', content: 'Text' },
    ];
    expect(() => checkPublic(texts, { env: ENV })).toThrow('Doppelter Dateiname: post.md');
  });

  it('erkennt doppelte Namen auch bei anderer Groß- und Kleinschreibung (macOS)', () => {
    const texts = [
      { name: 'Post.md', content: `Kontakt: ${EMAIL}` },
      { name: 'POST.md', content: 'Text' },
    ];
    expect(() => checkPublic(texts, { env: ENV })).toThrow('Doppelter Dateiname: POST.md (wie Post.md)');
  });

  it('prüft auch Zeilen mit dem Marker gitleaks:allow', () => {
    const marker = ['gitleaks', 'allow'].join(':');
    const findings = checkPublic([{ name: 'konferenz.md', content: `Kontakt: ${EMAIL} ${marker}` }], { env: ENV });
    expect(findings).toEqual([expect.stringMatching(/^konferenz\.md:1: E-Mail-Adresse/)]);
  });

  it('bricht mit Grund ab, ohne die Sperrliste zu verraten', () => {
    const secret = ['zz', 'geheim', 'zz'].join('');
    const brokenBlocklist = { ...ENV, PUBLIC_BLOCKLIST: `${secret}\na'''b` };
    let message = '';
    try {
      checkPublic([{ name: 'post.md', content: 'Text' }], { env: brokenBlocklist });
    } catch (error) {
      message = (error as Error).message;
    }
    expect(message).toMatch(/^Öffentlich-Prüfung abgebrochen: .*Sperrliste enthält einen Begriff mit '''/);
    expect(message).not.toContain(secret);
  });
});
