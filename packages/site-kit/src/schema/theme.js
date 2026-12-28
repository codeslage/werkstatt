import { z } from 'astro/zod';

const color = z
  .string()
  .regex(/^#[0-9a-fA-F]{6}$/, { error: 'muss eine Farbe mit sechs Hex-Stellen sein, z. B. #1a2b3c' });

// Die Werte landen unverändert in einer CSS-Datei: Zeichen wie ; { } würden daraus ausbrechen.
// Jeder Eintrag ist ein Name in Anführungszeichen oder eine Folge gültiger CSS-Bezeichner (nicht Ziffer, nicht `-` + Ziffer).
const QUOTED = /^("[\p{L}\p{N} ._-]+"|'[\p{L}\p{N} ._-]+')$/u;
const WORD = String.raw`-?[\p{L}_][\p{L}\p{N}_-]*`;
const WORDS = new RegExp(`^${WORD}( ${WORD})*$`, 'u');
// Allein als Eintrag ohne Anführungszeichen läse CSS sie als Schlüsselwort statt als Schriftname.
const RESERVED = new Set(['inherit', 'initial', 'unset', 'revert', 'revert-layer', 'default']);

/** @param {string} entry */
function isFontEntry(entry) {
  return QUOTED.test(entry) || (WORDS.test(entry) && !RESERVED.has(entry.toLowerCase()));
}

const fontList = z.string().refine((value) => value.split(',').every((entry) => isFontEntry(entry.trim())), {
  error: 'muss eine Schriftliste aus Namen und Kommas sein',
});

const LENGTH = '\\d+(\\.\\d+)?(rem|px)';
const length = z.string().regex(new RegExp(`^${LENGTH}$`), { error: 'muss eine Zahl mit rem oder px sein' });
const radius = z.string().regex(new RegExp(`^(0|${LENGTH})$`), { error: 'muss 0 oder eine Zahl mit rem oder px sein' });

export const themeSchema = z.strictObject({
  colors: z.strictObject({
    background: color,
    surface: color,
    text: color,
    textMuted: color,
    accent: color,
    onAccent: color,
    border: color,
  }),
  fonts: z.strictObject({ heading: fontList, body: fontList }),
  spacing: z.strictObject({ section: length, gap: length }),
  radius,
});
