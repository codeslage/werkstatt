// Plan 05, T-36: Signatur des Webhooks (X-Hub-Signature-256, HMAC-SHA256 über den rohen Inhalt) mit Web Crypto.
// crypto.subtle.verify vergleicht in konstanter Zeit; ein eigener Vergleich der Zeichenketten wäre angreifbar.

const HEADER = /^sha256=([0-9a-f]{64})$/;

/**
 * @param {string} secret Webhook-Secret; leer heißt: nicht eingerichtet, also ablehnen.
 * @param {string} body roher Inhalt der Anfrage
 * @param {string | null} header Wert von X-Hub-Signature-256
 * @returns {Promise<boolean>}
 */
export async function verifySignature(secret, body, header) {
  const match = HEADER.exec(header ?? '');
  if (!secret || !match?.[1]) return false;
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, [
    'verify',
  ]);
  const signature = new Uint8Array(match[1].match(/../g)?.map((pair) => parseInt(pair, 16)) ?? []);
  return crypto.subtle.verify('HMAC', key, signature, encoder.encode(body));
}
