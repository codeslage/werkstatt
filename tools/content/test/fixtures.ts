/** Ein gültiger Post nach dem Format aus dem Plan (Datenmodell). */
export const validPost = `---
id: 2026-12-09-zahl-der-woche
kanal: linkedin
format: zahl-der-woche
publish_at: 2026-12-09T19:00:00+01:00 # Standard-Slot
status: geplant
quellen:
  - werkstatt@0123abc:specs/06-webseite/retro.md
rechnungen:
  - '12,0 h von 35,75 h = 34 %'
interview:
  - 'Ich hätte mit drei Wochen gerechnet.'
---

Text des Posts
`;

/** Ersetzt die Zeile, die mit `key:` beginnt, oder entfernt sie bei `undefined`. */
export function withField(text: string, key: string, line: string | undefined): string {
  const pattern = new RegExp(`^${key}:.*\\n`, 'm');
  if (!pattern.test(text)) throw new Error(`Feld ${key} fehlt in der Vorlage`);
  return text.replace(pattern, line === undefined ? '' : `${line}\n`);
}
