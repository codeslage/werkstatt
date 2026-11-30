import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

// Projekt-Ergänzung (optional): prettier.project.js neben dieser Datei darf nur `plugins` und `overrides`
// beitragen, die gemeinsamen Einstellungen gelten immer (Change 2026-11-27-cwk-projekt-ergaenzung).
const projectFile = join(import.meta.dirname, 'prettier.project.js');
const project = existsSync(projectFile) ? (await import(pathToFileURL(projectFile).href)).default : {};

/** Gemeinsame Formatierung (AK-30). Einrückung und Zeilenenden kommen aus .editorconfig. */
export default {
  ...(project.plugins ? { plugins: project.plugins } : {}),
  ...(project.overrides ? { overrides: project.overrides } : {}),
  printWidth: 120,
  singleQuote: true,
  trailingComma: 'all',
  // Fließtext in Markdown nicht neu umbrechen: Specs und Protokolle behalten ihre Zeilen.
  proseWrap: 'preserve',
};
