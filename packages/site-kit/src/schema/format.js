// Meldungen nennen Bauteil, Angabe und Grund, nie den eingegebenen Wert (Kundendaten gehören nicht in Protokolle).
// Die Standardtexte der Prüfbibliothek können Werte enthalten; darum zählen nur Code, Pfad und die eigenen Gründe aus den Schemas.

/** @param {import('astro/zod').z.core.$ZodIssue} issue */
function reason(issue) {
  if (issue.code === 'invalid_type') return 'fehlt oder hat den falschen Typ';
  if (issue.code === 'invalid_format' || issue.code === 'custom' || issue.code === 'too_small') return issue.message;
  return 'ist ungültig';
}

/**
 * @param {string[]} prefix
 * @param {PropertyKey[]} path
 */
function label(prefix, path) {
  return [...prefix, ...path.map(String)].join('.') || 'siteKit';
}

// Ein unbekannter Schlüssel kann versehentlich Kundendaten enthalten (Mailadresse, Telefonnummer, Name); nur Namen, die wie eine Angabe des Kits geschrieben sind, dürfen ins Protokoll.
const IDENTIFIER = /^[a-z][A-Za-z0-9]{0,29}$/;

/**
 * @param {string[]} prefix
 * @param {PropertyKey[]} path
 * @param {string} key
 */
function unknownKeyLine(prefix, path, key) {
  if (IDENTIFIER.test(key)) return `site-kit: ${label(prefix, [...path, key])}: unbekannte Angabe`;
  return `site-kit: ${label(prefix, path)}: unbekannte Angabe mit ungültigem Namen`;
}

/**
 * @param {string[]} prefix
 * @param {import('astro/zod').z.core.$ZodIssue[]} issues
 * @returns {string[]}
 */
function lines(prefix, issues) {
  return issues.flatMap((issue) => {
    if (issue.code === 'unrecognized_keys') {
      return issue.keys.map((key) => unknownKeyLine(prefix, issue.path, key));
    }
    return [`site-kit: ${label(prefix, issue.path)}: ${reason(issue)}`];
  });
}

/**
 * Gibt die geprüften Angaben zurück oder wirft einen Error mit einer Zeile je Fehler.
 * @template {import('astro/zod').z.ZodType} S
 * @param {S} schema
 * @param {unknown} input
 * @param {string[]} prefix
 * @returns {import('astro/zod').z.output<S>}
 */
export function parseWith(schema, input, prefix) {
  const result = schema.safeParse(input);
  if (result.success) return result.data;
  throw new Error(lines(prefix, result.error.issues).join('\n'));
}
