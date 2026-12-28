/**
 * Baut aus dem geprüften Theme die Datei `/theme.css`. Es gibt nur Variablen auf `:root`, kein Inline-CSS auf den
 * Seiten, damit eine strenge Content-Security-Policy möglich bleibt.
 * @param {import('./schema/index.js').Theme} theme
 * @returns {string}
 */
export function themeToCss({ colors, fonts, spacing, radius }) {
  const variables = {
    '--kit-color-background': colors.background,
    '--kit-color-surface': colors.surface,
    '--kit-color-text': colors.text,
    '--kit-color-text-muted': colors.textMuted,
    '--kit-color-accent': colors.accent,
    '--kit-color-on-accent': colors.onAccent,
    '--kit-color-border': colors.border,
    '--kit-font-heading': fonts.heading,
    '--kit-font-body': fonts.body,
    '--kit-space-section': spacing.section,
    '--kit-space-gap': spacing.gap,
    '--kit-radius': radius,
  };
  const declarations = Object.entries(variables).map(([name, value]) => `  ${name}: ${value};`);
  return `:root {\n${declarations.join('\n')}\n}\n`;
}
