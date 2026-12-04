import { copyFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ESLint } from 'eslint';
import * as prettier from 'prettier';
import { afterEach, describe, expect, it } from 'vitest';

// Projekt-Repos bekommen eslint.config.js und prettier.config.js als feste CWK-Dateien. Eine optionale
// Projektdatei daneben darf ergänzen, die Grenzwerte nach Artikel XV aber nicht abschwächen
// (Change 2026-11-27-cwk-projekt-ergaenzung).
const configDir = fileURLToPath(new URL('..', import.meta.url));
const dirs: string[] = [];

// Innerhalb des Pakets, damit die Importe der Konfiguration (@eslint/js, typescript-eslint) auflösbar sind.
function projectDir(files: Record<string, string> = {}): string {
  const dir = mkdtempSync(join(configDir, 'test', '.tmp-'));
  dirs.push(dir);
  copyFileSync(join(configDir, 'eslint.config.js'), join(dir, 'eslint.config.js'));
  copyFileSync(join(configDir, 'prettier.config.js'), join(dir, 'prettier.config.js'));
  for (const [name, content] of Object.entries(files)) writeFileSync(join(dir, name), content);
  return dir;
}

async function ruleIds(dir: string, code: string): Promise<string[]> {
  // Mehrere Konfigurationsordner in einem Prozess: typescript-eslint braucht dann den Wurzelordner ausdrücklich.
  const eslint = new ESLint({
    cwd: dir,
    overrideConfigFile: join(dir, 'eslint.config.js'),
    overrideConfig: { languageOptions: { parserOptions: { tsconfigRootDir: dir } } },
  });
  const [result] = await eslint.lintText(code, { filePath: join(dir, 'example.js') });
  return (result?.messages ?? []).map((message) => message.ruleId ?? `parse: ${message.message}`);
}

// Komplexität 11 liegt über dem Grenzwert 10.
const complexCode = `export function f(a) {\n${Array.from({ length: 10 }, (_, i) => `  if (a === ${i}) return ${i};`).join('\n')}\n  return -1;\n}\n`;

afterEach(() => {
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

describe('eslint.config.js mit Projektdatei', () => {
  it('meldet ohne Projektdatei nur die gemeinsamen Regeln', async () => {
    const dir = projectDir();
    expect(await ruleIds(dir, 'export const a = 1;\n')).toEqual([]);
    expect(await ruleIds(dir, complexCode)).toContain('complexity');
  });

  it('wendet zusätzliche Regeln aus eslint.project.js an', async () => {
    const dir = projectDir({ 'eslint.project.js': "export default [{ rules: { 'no-var': 'error' } }];\n" });
    expect(await ruleIds(dir, 'export var a = 1;\n')).toContain('no-var');
  });

  it('bricht sichtbar ab, wenn die Projektdatei das belegte no-restricted-syntax setzt', async () => {
    const dir = projectDir({
      'eslint.project.js': "export default [{ rules: { 'no-restricted-syntax': ['error', 'WithStatement'] } }];\n",
    });
    await expect(ruleIds(dir, 'export const a = 1;\n')).rejects.toThrow(/no-restricted-syntax/);
  });

  it('lässt die Grenzwerte nach Artikel XV nicht abschalten', async () => {
    const dir = projectDir({
      'eslint.project.js': "export default [{ rules: { complexity: 'off', 'no-empty': 'off' } }];\n",
    });
    const ids = await ruleIds(dir, `${complexCode}try { f(1); } catch {}\n`);
    expect(ids).toContain('complexity');
    expect(ids).toContain('no-empty');
  });
});

describe('prettier.config.js mit Projektdatei', () => {
  it('übernimmt plugins und overrides, aber keine gemeinsamen Einstellungen', async () => {
    const dir = projectDir({
      'prettier.project.js':
        "export default { printWidth: 80, plugins: ['example-plugin'], overrides: [{ files: '*.x', options: { parser: 'babel' } }] };\n",
    });
    const config = (await import(join(dir, 'prettier.config.js'))).default;
    expect(config.plugins).toEqual(['example-plugin']);
    expect(config.overrides).toEqual([{ files: '*.x', options: { parser: 'babel' } }]);
    expect(config.printWidth).toBe(120);
  });

  it('entfernt gemeinsame Einstellungen aus den overrides', async () => {
    const dir = projectDir({
      'prettier.project.js':
        "export default { overrides: [{ files: '*', options: { printWidth: 40, singleQuote: false, parser: 'babel' } }] };\n",
    });
    const resolved = await prettier.resolveConfig(join(dir, 'example.js'), { config: join(dir, 'prettier.config.js') });
    expect(resolved).toMatchObject({ printWidth: 120, singleQuote: true, parser: 'babel' });
  });

  it('ist ohne Projektdatei unverändert', async () => {
    const dir = projectDir();
    const resolved = await prettier.resolveConfig(join(dir, 'example.js'), { config: join(dir, 'prettier.config.js') });
    expect(resolved).toMatchObject({ printWidth: 120, singleQuote: true, trailingComma: 'all', proseWrap: 'preserve' });
    expect(resolved?.plugins ?? []).toEqual([]);
  });
});
