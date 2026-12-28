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

// Der Name einer unbekannten Angabe kann Kundendaten enthalten (Mailadresse, Name); darum nennt die Meldung nur die erlaubten Namen aus dem Schema selbst.
// Optionale Angaben packen Objekt oder Liste ein; eine Liste (mit `element`) bleibt dagegen stehen.
/**
 * @param {any} node
 * @returns {any}
 */
function unwrapOptional(node) {
  return node.element === undefined && typeof node.unwrap === 'function' ? unwrapOptional(node.unwrap()) : node;
}

/**
 * @param {unknown} schema
 * @param {PropertyKey[]} path
 */
function allowedNames(schema, path) {
  /** @type {any} */
  let node = schema;
  for (const segment of path) {
    node = unwrapOptional(node);
    node = node.element ?? node.shape[segment];
  }
  return Object.keys(unwrapOptional(node).shape).join(', ');
}

/**
 * @param {unknown} schema
 * @param {string[]} prefix
 * @param {import('astro/zod').z.core.$ZodIssue[]} issues
 * @returns {string[]}
 */
function lines(schema, prefix, issues) {
  return issues.map((issue) => {
    if (issue.code === 'unrecognized_keys') {
      return `site-kit: ${label(prefix, issue.path)}: unbekannte Angabe, erlaubt sind ${allowedNames(schema, issue.path)}`;
    }
    return `site-kit: ${label(prefix, issue.path)}: ${reason(issue)}`;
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
  throw new Error(lines(schema, prefix, result.error.issues).join('\n'));
}
