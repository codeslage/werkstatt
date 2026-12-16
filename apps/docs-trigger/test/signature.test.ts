import { describe, expect, it } from 'vitest';
import { verifySignature } from '../src/signature.js';
import { SECRET, sign } from './helpers.ts';

// Plan 05, T-36 (AK-12): Nur Ereignisse mit gültiger Signatur von GitHub werden verarbeitet (Artikel VII).
describe('verifySignature', () => {
  const body = '{"ref":"refs/heads/main"}';

  it('nimmt eine gültige Signatur an', async () => {
    expect(await verifySignature(SECRET, body, sign(body))).toBe(true);
  });

  it('lehnt eine Signatur mit anderem Secret ab', async () => {
    expect(await verifySignature(SECRET, body, sign(body, 'anderes-secret'))).toBe(false);
  });

  it('lehnt eine Signatur zu verändertem Inhalt ab', async () => {
    expect(await verifySignature(SECRET, `${body} `, sign(body))).toBe(false);
  });

  it.each([
    ['fehlt', null],
    ['ohne Präfix', sign(body).slice('sha256='.length)],
    ['mit SHA-1', `sha1=${'0'.repeat(40)}`],
    ['zu kurz', 'sha256=abcd'],
    ['kein Hex', `sha256=${'z'.repeat(64)}`],
  ])('lehnt einen Header ab, der %s', async (_, header) => {
    expect(await verifySignature(SECRET, body, header)).toBe(false);
  });

  it('lehnt ab, wenn kein Secret gesetzt ist', async () => {
    expect(await verifySignature('', body, sign(body, ''))).toBe(false);
  });
});
