import { z } from 'astro/zod';

const color = z
  .string()
  .regex(/^#[0-9a-fA-F]{6}$/, { error: 'muss eine Farbe mit sechs Hex-Stellen sein, z. B. #1a2b3c' });

// Die Werte landen unverändert in einer CSS-Datei: Zeichen wie ; { } würden daraus ausbrechen.
const fontList = z
  .string()
  .regex(/^[\p{L}\p{N} ,.'"_-]+$/u, { error: 'muss eine Schriftliste aus Namen und Kommas sein' });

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
