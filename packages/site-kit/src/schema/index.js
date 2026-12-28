import { z } from 'astro/zod';
import { componentSchemas } from './components.js';
import { parseWith } from './format.js';
import { themeSchema } from './theme.js';

/** @typedef {import('astro/zod').z.infer<typeof themeSchema>} Theme */

const optionsSchema = z.strictObject({ theme: themeSchema, live: z.boolean().optional() });

/**
 * Prüft die Angaben eines Bauteils. Ein unbekannter Bauteilname ist ein Programmierfehler und wirft ebenfalls.
 * @template {keyof typeof componentSchemas} K
 * @param {K} component
 * @param {unknown} props
 * @returns {import('astro/zod').z.infer<(typeof componentSchemas)[K]>}
 */
export function parseProps(component, props) {
  if (!Object.hasOwn(componentSchemas, component)) {
    throw new Error(`site-kit: ${String(component)}: unbekanntes Bauteil`);
  }
  return parseWith(componentSchemas[component], props, [component]);
}

/**
 * @param {unknown} theme
 * @returns {Theme}
 */
export function parseTheme(theme) {
  return parseWith(themeSchema, theme, ['theme']);
}

/**
 * Prüft das Argument von `siteKit()`.
 * @param {unknown} options
 * @returns {{ theme: Theme, live?: boolean | undefined }}
 */
export function parseOptions(options) {
  return parseWith(optionsSchema, options, []);
}
